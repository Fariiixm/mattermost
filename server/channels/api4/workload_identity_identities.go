// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

package api4

import (
	"crypto/hmac"
	"errors"
	"net/http"
	"strings"

	"github.com/gorilla/mux"

	"github.com/mattermost/mattermost/server/public/model"
	"github.com/mattermost/mattermost/server/v8/channels/app/workloadidentity/trust"
	"github.com/mattermost/mattermost/server/v8/channels/store"
)

const wiStaticSourceBotToken = "bot_token"

type workloadOwnerView struct {
	UserID      string `json:"user_id"`
	Username    string `json:"username"`
	DisplayName string `json:"display_name"`
	Active      bool   `json:"active"`
}

type workloadMethodView struct {
	*model.WorkloadAuthMethod
	IssuerID   string                       `json:"issuer_id,omitempty"`
	IssuerName string                       `json:"issuer_name,omitempty"`
	Template   model.WorkloadIssuerTemplate `json:"template,omitempty"`
	Subject    string                       `json:"subject,omitempty"`
	Audience   string                       `json:"audience,omitempty"`
}

type workloadIdentityView struct {
	*model.WorkloadIdentity
	BotUsername         string                         `json:"bot_username,omitempty"`
	UseWorkloadIdentity bool                           `json:"use_workload_identity,omitempty"`
	Owners              []workloadOwnerView            `json:"owners"`
	Methods             []workloadMethodView           `json:"methods"`
	Bindings            []*model.WorkloadTargetBinding `json:"bindings"`
}

type workloadBotTokenView struct {
	ID          string `json:"id"`
	Description string `json:"description"`
	CreateAt    int64  `json:"create_at"`
	ExpiresAt   int64  `json:"expires_at"`
	LastUsedAt  int64  `json:"last_used_at"`
	Adopted     bool   `json:"adopted"`
}

type workloadUnmanagedBot struct {
	UserID      string `json:"user_id"`
	Username    string `json:"username"`
	DisplayName string `json:"display_name"`
	Description string `json:"description"`
	Adoptable   bool   `json:"adoptable"`
	Reason      string `json:"reason,omitempty"`
}

// workloadUnmanagedWebhook carries an HMAC-keyed opaque ref instead of the raw webhook ID.
type workloadUnmanagedWebhook struct {
	Ref         string `json:"ref"`
	DisplayName string `json:"display_name"`
	ChannelID   string `json:"channel_id"`
	TeamID      string `json:"team_id"`
}

func buildWorkloadIdentityView(c *Context, identity *model.WorkloadIdentity) (*workloadIdentityView, error) {
	ws := c.App.Srv().Store().WorkloadIdentity()
	view := &workloadIdentityView{
		WorkloadIdentity: identity,
		Owners:           []workloadOwnerView{},
		Methods:          []workloadMethodView{},
	}

	if identity.BotUserID != "" {
		if botUser, appErr := c.App.GetUser(c.AppContext, identity.BotUserID); appErr == nil {
			view.BotUsername = botUser.Username
		}
		if bot, bErr := c.App.Srv().Store().Bot().Get(identity.BotUserID, true); bErr == nil && bot != nil {
			view.UseWorkloadIdentity = bot.UseWorkloadIdentity
		}
	}

	owners, err := ws.ListOwners(c.AppContext, identity.ID)
	if err != nil {
		return nil, err
	}
	for _, o := range owners {
		ov := workloadOwnerView{UserID: o.UserID}
		if u, appErr := c.App.GetUser(c.AppContext, o.UserID); appErr == nil {
			ov.Username = u.Username
			ov.DisplayName = u.GetDisplayName(model.ShowUsername)
			ov.Active = u.DeleteAt == 0
		}
		view.Owners = append(view.Owners, ov)
	}

	methods, err := ws.ListMethodsByIdentity(c.AppContext, identity.ID)
	if err != nil {
		return nil, err
	}
	issuers := map[string]*model.WorkloadIssuer{}
	var staticTokenIDs []string
	for _, m := range methods {
		mv := workloadMethodView{WorkloadAuthMethod: m}
		if m.OIDCConfig != nil {
			mv.IssuerID = m.OIDCConfig.IssuerID
			mv.Subject = m.OIDCConfig.SubjectValue
			mv.Audience = m.OIDCConfig.Audience
			issuer, ok := issuers[mv.IssuerID]
			if !ok {
				if issuer, err = ws.GetIssuer(c.AppContext, mv.IssuerID); err == nil {
					issuers[mv.IssuerID] = issuer
				}
			}
			if issuer != nil {
				mv.IssuerName = issuer.Name
				mv.Template = issuer.Template
			}
		}
		if m.StaticConfig != nil && m.StaticConfig.TokenID != "" {
			staticTokenIDs = append(staticTokenIDs, m.StaticConfig.TokenID)
		}
		view.Methods = append(view.Methods, mv)
	}

	if len(staticTokenIDs) > 0 {
		if used, uErr := ws.LastUsedByToken(c.AppContext, staticTokenIDs); uErr == nil {
			for i := range view.Methods {
				if m := view.Methods[i]; m.StaticConfig != nil && used[m.StaticConfig.TokenID] > m.LastUsedAt {
					view.Methods[i].LastUsedAt = used[m.StaticConfig.TokenID]
				}
			}
		}
	}

	bindings, err := ws.ListBindingsByIdentity(c.AppContext, identity.ID)
	if err != nil {
		return nil, err
	}
	view.Bindings = c.App.WorkloadIdentityPopulateBindingViews(bindings)
	return view, nil
}

func loadManagedWorkloadIdentity(c *Context, w http.ResponseWriter, r *http.Request) *model.WorkloadIdentity {
	identity, err := c.App.Srv().Store().WorkloadIdentity().GetIdentity(c.AppContext, mux.Vars(r)["identity_id"])
	if err != nil {
		writeWIStoreErr(w, err, "identity not found")
		return nil
	}
	if !wiCanManageIdentity(c, identity) {
		c.SetPermissionError(model.PermissionManageWorkloadIdentities)
		return nil
	}
	return identity
}

func writeWorkloadIdentityView(c *Context, w http.ResponseWriter, identity *model.WorkloadIdentity, status int) {
	view, err := buildWorkloadIdentityView(c, identity)
	if err != nil {
		writeWIErr(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeWIJSON(w, status, view)
}

func listWorkloadIdentities(c *Context, w http.ResponseWriter, _ *http.Request) {
	if !wiHasAnyIntegrationsPerm(c) {
		c.SetPermissionError(model.PermissionManageWorkloadIdentities)
		return
	}
	identities, err := c.App.Srv().Store().WorkloadIdentity().ListIdentities(c.AppContext)
	if err != nil {
		writeWIErr(w, http.StatusInternalServerError, err.Error())
		return
	}
	out := make([]*workloadIdentityView, 0, len(identities))
	for _, ident := range identities {
		if !wiCanManageIdentity(c, ident) {
			continue
		}
		v, vErr := buildWorkloadIdentityView(c, ident)
		if vErr != nil {
			writeWIErr(w, http.StatusInternalServerError, vErr.Error())
			return
		}
		out = append(out, v)
	}
	writeWIJSON(w, http.StatusOK, out)
}

func createWorkloadIdentity(c *Context, w http.ResponseWriter, r *http.Request) {
	if !wiHasAnyIntegrationsPerm(c) {
		c.SetPermissionError(model.PermissionManageWorkloadIdentities)
		return
	}
	var req struct {
		Name        string `json:"name"`
		Description string `json:"description"`
		BotUserID   string `json:"bot_user_id"`
		CreateBot   *struct {
			Username    string `json:"username"`
			DisplayName string `json:"display_name"`
			Description string `json:"description"`
		} `json:"create_bot"`
		Labels         []string `json:"labels"`
		OwnerIDs       []string `json:"owner_ids"`
		OwnerUsernames []string `json:"owner_usernames"`
		ExpiresAt      int64    `json:"expires_at"`
	}
	if !decodeWIJSON(w, r, &req) {
		return
	}
	if strings.TrimSpace(req.Name) == "" {
		writeWIErr(w, http.StatusBadRequest, "name is required")
		return
	}
	if req.CreateBot != nil && req.BotUserID != "" {
		writeWIErr(w, http.StatusBadRequest, "specify either create_bot or bot_user_id, not both")
		return
	}

	actor := c.AppContext.Session().UserId
	sess := *c.AppContext.Session()
	ws := c.App.Srv().Store().WorkloadIdentity()

	for _, username := range req.OwnerUsernames {
		user, appErr := c.App.GetUserByUsername(strings.TrimPrefix(strings.TrimSpace(username), "@"))
		if appErr != nil || user.IsBot || user.DeleteAt != 0 {
			writeWIErr(w, http.StatusBadRequest, "owner not found or not an active person: "+username)
			return
		}
		req.OwnerIDs = append(req.OwnerIDs, user.Id)
	}

	var botUsername string
	if req.CreateBot != nil {
		if !wiHasAdminPerm(c) && !c.App.SessionHasPermissionTo(sess, model.PermissionCreateBot) {
			c.SetPermissionError(model.PermissionCreateBot)
			return
		}
		if strings.TrimSpace(req.CreateBot.Username) == "" {
			writeWIErr(w, http.StatusBadRequest, "bot username is required")
			return
		}
		bot, appErr := c.App.WorkloadIdentityInlineCreateBot(
			c.AppContext,
			actor,
			strings.TrimSpace(req.CreateBot.Username),
			strings.TrimSpace(req.CreateBot.DisplayName),
			strings.TrimSpace(req.CreateBot.Description),
		)
		if appErr != nil {
			writeWIErr(w, appErr.StatusCode, appErr.Message)
			return
		}
		req.BotUserID = bot.UserId
		botUsername = bot.Username
	} else if req.BotUserID != "" {
		if !wiHasAdminPerm(c) {
			if permErr := c.App.SessionHasPermissionToManageBot(c.AppContext, sess, req.BotUserID); permErr != nil {
				c.Err = permErr
				return
			}
		}
		botUser, appErr := c.App.GetUser(c.AppContext, req.BotUserID)
		if appErr != nil || !botUser.IsBot {
			writeWIErr(w, http.StatusBadRequest, "bot account not found")
			return
		}
		if botRec, bErr := c.App.Srv().Store().Bot().Get(req.BotUserID, false); bErr == nil && wiBotOwnedByPlugin(c, botRec) {
			writeWIErr(w, http.StatusBadRequest, "plugin-owned bots cannot be adopted")
			return
		}
		if _, err := ws.GetIdentityByBotUserID(c.AppContext, req.BotUserID); err == nil {
			writeWIErr(w, http.StatusConflict, "this bot account is already bound to an identity")
			return
		}
		botUsername = botUser.Username
	}

	_ = c.App.EnsureWorkloadIdentityDefaultPolicy(c.AppContext)

	now := model.GetMillis()
	labels := req.Labels
	if labels == nil {
		labels = []string{}
	}
	identity := &model.WorkloadIdentity{
		ID:          model.NewId(),
		Name:        strings.TrimSpace(req.Name),
		Description: req.Description,
		Status:      model.WorkloadIdentityStatusActive,
		BotUserID:   req.BotUserID,
		Labels:      labels,
		ExpiresAt:   req.ExpiresAt,
		CreatedBy:   actor,
		CreatedAt:   now,
		UpdatedAt:   now,
	}
	if err := ws.CreateIdentity(c.AppContext, identity); err != nil {
		writeWIErr(w, http.StatusInternalServerError, err.Error())
		return
	}

	owners := req.OwnerIDs
	if len(owners) == 0 && actor != "" {
		owners = []string{actor}
	}
	for _, uid := range owners {
		_ = ws.AddOwner(c.AppContext, &model.WorkloadOwner{
			IdentityID: identity.ID,
			UserID:     uid,
			AddedBy:    actor,
			AddedAt:    now,
		})
	}
	if req.BotUserID != "" {
		_ = ws.CreateBinding(c.AppContext, &model.WorkloadTargetBinding{
			ID:          model.NewId(),
			IdentityID:  identity.ID,
			Kind:        model.TargetKindBotLogin,
			TargetRef:   botUsername,
			DisplayName: "Act as " + botUsername,
			Enabled:     true,
			CreatedBy:   actor,
			CreatedAt:   now,
			UpdatedAt:   now,
		})
	}
	if err := c.App.WorkloadIdentityExchangeService(c.AppContext).Reconcile(c.AppContext.Context(), identity); err != nil {
		writeWIErr(w, http.StatusInternalServerError, err.Error())
		return
	}
	c.App.WorkloadIdentityAudit(c.AppContext, model.AuditEventWorkloadIdentityCreate, actor, map[string]any{
		"identity_id": identity.ID,
	})
	writeWorkloadIdentityView(c, w, identity, http.StatusCreated)
}

func getWorkloadIdentity(c *Context, w http.ResponseWriter, r *http.Request) {
	identity := loadManagedWorkloadIdentity(c, w, r)
	if identity == nil {
		return
	}
	writeWorkloadIdentityView(c, w, identity, http.StatusOK)
}

func updateWorkloadIdentity(c *Context, w http.ResponseWriter, r *http.Request) {
	identity := loadManagedWorkloadIdentity(c, w, r)
	if identity == nil {
		return
	}
	var req struct {
		Name        string   `json:"name"`
		Description string   `json:"description"`
		Labels      []string `json:"labels"`
		ExpiresAt   int64    `json:"expires_at"`
	}
	if !decodeWIJSON(w, r, &req) {
		return
	}
	if strings.TrimSpace(req.Name) == "" {
		writeWIErr(w, http.StatusBadRequest, "name is required")
		return
	}
	identity.Name = strings.TrimSpace(req.Name)
	identity.Description = req.Description
	identity.Labels = req.Labels
	if identity.Labels == nil {
		identity.Labels = []string{}
	}
	identity.ExpiresAt = req.ExpiresAt
	identity.UpdatedAt = model.GetMillis()
	if err := c.App.Srv().Store().WorkloadIdentity().UpdateIdentity(c.AppContext, identity); err != nil {
		writeWIStoreErr(w, err, "identity not found")
		return
	}
	c.App.WorkloadIdentityAudit(c.AppContext, model.AuditEventWorkloadIdentityUpdate, c.AppContext.Session().UserId, map[string]any{
		"identity_id": identity.ID,
	})
	writeWorkloadIdentityView(c, w, identity, http.StatusOK)
}

func deleteWorkloadIdentity(c *Context, w http.ResponseWriter, r *http.Request) {
	identity := loadManagedWorkloadIdentity(c, w, r)
	if identity == nil {
		return
	}
	if appErr := c.App.WorkloadIdentityRevokeAllTokens(c.AppContext, identity.ID); appErr != nil {
		writeWIErr(w, appErr.StatusCode, appErr.Message)
		return
	}
	if err := c.App.Srv().Store().WorkloadIdentity().DeleteIdentity(c.AppContext, identity.ID); err != nil {
		writeWIStoreErr(w, err, "identity not found")
		return
	}
	c.App.WorkloadIdentityAudit(c.AppContext, model.AuditEventWorkloadIdentityDelete, c.AppContext.Session().UserId, map[string]any{
		"identity_id": identity.ID,
	})
	w.WriteHeader(http.StatusNoContent)
}

func addWorkloadIdentityOwner(c *Context, w http.ResponseWriter, r *http.Request) {
	identity := loadManagedWorkloadIdentity(c, w, r)
	if identity == nil {
		return
	}
	var req struct {
		Username string `json:"username"`
	}
	if !decodeWIJSON(w, r, &req) {
		return
	}
	user, appErr := c.App.GetUserByUsername(strings.TrimPrefix(strings.TrimSpace(req.Username), "@"))
	if appErr != nil {
		writeWIErr(w, http.StatusNotFound, "user not found")
		return
	}
	if user.IsBot {
		writeWIErr(w, http.StatusBadRequest, "owners must be people, not bot accounts")
		return
	}
	if user.DeleteAt != 0 {
		writeWIErr(w, http.StatusBadRequest, "owners must be active users")
		return
	}
	if err := c.App.Srv().Store().WorkloadIdentity().AddOwner(c.AppContext, &model.WorkloadOwner{
		IdentityID: identity.ID,
		UserID:     user.Id,
		AddedBy:    c.AppContext.Session().UserId,
		AddedAt:    model.GetMillis(),
	}); err != nil {
		writeWIErr(w, http.StatusInternalServerError, err.Error())
		return
	}
	if err := c.App.WorkloadIdentityExchangeService(c.AppContext).Reconcile(c.AppContext.Context(), identity); err != nil {
		writeWIErr(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeWorkloadIdentityView(c, w, identity, http.StatusOK)
}

func removeWorkloadIdentityOwner(c *Context, w http.ResponseWriter, r *http.Request) {
	identity := loadManagedWorkloadIdentity(c, w, r)
	if identity == nil {
		return
	}
	if err := c.App.Srv().Store().WorkloadIdentity().RemoveOwner(c.AppContext, identity.ID, mux.Vars(r)["user_id"]); err != nil {
		writeWIErr(w, http.StatusInternalServerError, err.Error())
		return
	}
	if err := c.App.WorkloadIdentityExchangeService(c.AppContext).Reconcile(c.AppContext.Context(), identity); err != nil {
		writeWIErr(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeWorkloadIdentityView(c, w, identity, http.StatusOK)
}

func suspendWorkloadIdentity(c *Context, w http.ResponseWriter, r *http.Request) {
	identity := loadManagedWorkloadIdentity(c, w, r)
	if identity == nil {
		return
	}
	updated, appErr := c.App.WorkloadIdentitySuspend(c.AppContext, identity.ID)
	if appErr != nil {
		writeWIErr(w, appErr.StatusCode, appErr.Message)
		return
	}
	c.App.WorkloadIdentityAudit(c.AppContext, model.AuditEventWorkloadIdentitySuspend, c.AppContext.Session().UserId, map[string]any{
		"identity_id": identity.ID,
	})
	writeWorkloadIdentityView(c, w, updated, http.StatusOK)
}

func resumeWorkloadIdentity(c *Context, w http.ResponseWriter, r *http.Request) {
	identity := loadManagedWorkloadIdentity(c, w, r)
	if identity == nil {
		return
	}
	updated, appErr := c.App.WorkloadIdentityResume(c.AppContext, identity.ID)
	if appErr != nil {
		writeWIErr(w, appErr.StatusCode, appErr.Message)
		return
	}
	c.App.WorkloadIdentityAudit(c.AppContext, model.AuditEventWorkloadIdentityResume, c.AppContext.Session().UserId, map[string]any{
		"identity_id": identity.ID,
	})
	writeWorkloadIdentityView(c, w, updated, http.StatusOK)
}

func endWorkloadIdentityTokens(c *Context, w http.ResponseWriter, r *http.Request) {
	identity := loadManagedWorkloadIdentity(c, w, r)
	if identity == nil {
		return
	}
	if appErr := c.App.WorkloadIdentityRevokeAllTokens(c.AppContext, identity.ID); appErr != nil {
		writeWIErr(w, appErr.StatusCode, appErr.Message)
		return
	}
	c.App.WorkloadIdentityAudit(c.AppContext, model.AuditEventWorkloadIdentityRevokeAll, c.AppContext.Session().UserId, map[string]any{
		"identity_id": identity.ID,
	})
	reloaded, err := c.App.Srv().Store().WorkloadIdentity().GetIdentity(c.AppContext, identity.ID)
	if err != nil {
		writeWIStoreErr(w, err, "identity not found")
		return
	}
	writeWorkloadIdentityView(c, w, reloaded, http.StatusOK)
}

func createWorkloadIdentityMethod(c *Context, w http.ResponseWriter, r *http.Request) {
	identity := loadManagedWorkloadIdentity(c, w, r)
	if identity == nil {
		return
	}
	var req struct {
		Name           string                          `json:"name"`
		Type           model.WorkloadAuthMethodType    `json:"type"`
		Enabled        *bool                           `json:"enabled"`
		ExpiresAt      int64                           `json:"expires_at"`
		IssuerID       string                          `json:"issuer_id"`
		TemplateParams map[string]string               `json:"template_params"`
		Audience       string                          `json:"audience"`
		OIDCConfig     *model.WorkloadOIDCMethodConfig `json:"oidc_config"`
		TokenID        string                          `json:"token_id"`
	}
	if !decodeWIJSON(w, r, &req) {
		return
	}
	enabled := req.Enabled == nil || *req.Enabled
	switch req.Type {
	case model.WorkloadAuthMethodStaticToken:
		createStaticWorkloadMethod(c, w, identity, req.Name, enabled, req.TokenID)
		return
	case model.WorkloadAuthMethodOIDCFederation:
	default:
		writeWIErr(w, http.StatusBadRequest, "unsupported method type")
		return
	}

	issuerID := req.IssuerID
	if req.OIDCConfig != nil {
		issuerID = req.OIDCConfig.IssuerID
	}
	ws := c.App.Srv().Store().WorkloadIdentity()
	issuer, err := ws.GetIssuer(c.AppContext, issuerID)
	if err != nil {
		writeWIErr(w, http.StatusBadRequest, "issuer not found")
		return
	}
	cfg := req.OIDCConfig
	if cfg == nil {
		built, bErr := trust.Build(issuer.Template, issuer.ID, req.TemplateParams, wiAudienceFor(c, issuer, req.Audience))
		if bErr != nil {
			writeWIErr(w, http.StatusBadRequest, bErr.Error())
			return
		}
		cfg = built.Config
	}
	if err := trust.ValidateOIDCConfig(cfg); err != nil {
		writeWIErr(w, http.StatusBadRequest, err.Error())
		return
	}

	now := model.GetMillis()
	name := strings.TrimSpace(req.Name)
	if name == "" {
		name = issuer.Name
	}
	method := &model.WorkloadAuthMethod{
		ID:         model.NewId(),
		IdentityID: identity.ID,
		Type:       model.WorkloadAuthMethodOIDCFederation,
		Name:       name,
		Enabled:    enabled,
		ExpiresAt:  req.ExpiresAt,
		CreatedBy:  c.AppContext.Session().UserId,
		CreatedAt:  now,
		UpdatedAt:  now,
		OIDCConfig: cfg,
	}
	if err := ws.CreateMethod(c.AppContext, method); err != nil {
		writeWIErr(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeWIJSON(w, http.StatusCreated, method)
}

func createStaticWorkloadMethod(c *Context, w http.ResponseWriter, identity *model.WorkloadIdentity, name string, enabled bool, tokenID string) {
	if identity.BotUserID == "" {
		writeWIErr(w, http.StatusBadRequest, "identity has no bot")
		return
	}
	tok, err := c.App.Srv().Store().UserAccessToken().Get(tokenID)
	if err != nil || tok.UserId != identity.BotUserID || !tok.IsActive {
		writeWIErr(w, http.StatusBadRequest, "bot token not found for this identity's bot")
		return
	}
	if tok.WorkloadIdentityId != "" {
		writeWIErr(w, http.StatusBadRequest, "exchange-issued tokens cannot be adopted as static methods")
		return
	}

	ws := c.App.Srv().Store().WorkloadIdentity()
	methods, err := ws.ListMethodsByIdentity(c.AppContext, identity.ID)
	if err != nil {
		writeWIErr(w, http.StatusInternalServerError, err.Error())
		return
	}
	for _, m := range methods {
		if m.StaticConfig != nil && m.StaticConfig.TokenID == tok.Id {
			writeWIErr(w, http.StatusConflict, "this token is already adopted")
			return
		}
	}

	now := model.GetMillis()
	name = strings.TrimSpace(name)
	if name == "" {
		name = tok.Description
	}
	method := &model.WorkloadAuthMethod{
		ID:         model.NewId(),
		IdentityID: identity.ID,
		Type:       model.WorkloadAuthMethodStaticToken,
		Name:       name,
		Enabled:    enabled,
		ExpiresAt:  tok.ExpiresAt,
		CreatedBy:  c.AppContext.Session().UserId,
		CreatedAt:  now,
		UpdatedAt:  now,
		StaticConfig: &model.WorkloadStaticTokenConfig{
			SourceKind: wiStaticSourceBotToken,
			Reference:  tok.Id,
			TokenID:    tok.Id,
		},
	}

	_ = c.App.EnsureWorkloadIdentityDefaultPolicy(c.AppContext)
	_, decision, evalErr := c.App.EvaluateStaticTokenCompliance(c.AppContext, identity, method)
	if evalErr != nil {
		writeWIErr(w, http.StatusInternalServerError, "failed to evaluate policy")
		return
	}
	if decision.Enforced() {
		writeWIErr(w, http.StatusBadRequest, decision.Reason())
		return
	}

	if err := ws.CreateMethod(c.AppContext, method); err != nil {
		writeWIErr(w, http.StatusInternalServerError, err.Error())
		return
	}
	c.App.WorkloadIdentityAudit(c.AppContext, model.AuditEventWorkloadMethodCreate, c.AppContext.Session().UserId, map[string]any{
		"identity_id": identity.ID,
		"token_id":    tok.Id,
		"kind":        "static_token_adopt",
	})
	writeWIJSON(w, http.StatusCreated, workloadMethodView{WorkloadAuthMethod: method})
}

func deleteWorkloadIdentityMethod(c *Context, w http.ResponseWriter, r *http.Request) {
	identity := loadManagedWorkloadIdentity(c, w, r)
	if identity == nil {
		return
	}
	ws := c.App.Srv().Store().WorkloadIdentity()
	method, err := ws.GetMethod(c.AppContext, mux.Vars(r)["method_id"])
	if err != nil || method.IdentityID != identity.ID {
		writeWIErr(w, http.StatusNotFound, "method not found")
		return
	}
	if err := ws.DeleteMethod(c.AppContext, method.ID); err != nil {
		writeWIStoreErr(w, err, "method not found")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func listWorkloadIdentityBotTokens(c *Context, w http.ResponseWriter, r *http.Request) {
	identity := loadManagedWorkloadIdentity(c, w, r)
	if identity == nil {
		return
	}
	if identity.BotUserID == "" {
		writeWIJSON(w, http.StatusOK, []workloadBotTokenView{})
		return
	}
	toks, err := c.App.Srv().Store().UserAccessToken().GetByUser(identity.BotUserID, 0, 500)
	if err != nil {
		writeWIErr(w, http.StatusInternalServerError, err.Error())
		return
	}
	ws := c.App.Srv().Store().WorkloadIdentity()
	methods, err := ws.ListMethodsByIdentity(c.AppContext, identity.ID)
	if err != nil {
		writeWIErr(w, http.StatusInternalServerError, err.Error())
		return
	}
	adopted := map[string]bool{}
	for _, m := range methods {
		if m.StaticConfig != nil {
			adopted[m.StaticConfig.TokenID] = true
		}
	}
	var ids []string
	var active []*model.UserAccessToken
	for _, t := range toks {
		if !t.IsActive || t.WorkloadIdentityId != "" {
			continue
		}
		active = append(active, t)
		ids = append(ids, t.Id)
	}
	used, err := ws.LastUsedByToken(c.AppContext, ids)
	if err != nil {
		writeWIErr(w, http.StatusInternalServerError, err.Error())
		return
	}
	out := make([]workloadBotTokenView, 0, len(active))
	for _, t := range active {
		out = append(out, workloadBotTokenView{
			ID:          t.Id,
			Description: t.Description,
			CreateAt:    t.CreateAt,
			ExpiresAt:   t.ExpiresAt,
			LastUsedAt:  used[t.Id],
			Adopted:     adopted[t.Id],
		})
	}
	writeWIJSON(w, http.StatusOK, out)
}

func createWorkloadIdentityBinding(c *Context, w http.ResponseWriter, r *http.Request) {
	identity := loadManagedWorkloadIdentity(c, w, r)
	if identity == nil {
		return
	}
	var req struct {
		Kind          model.TargetKind                `json:"kind"`
		TargetRef     string                          `json:"target_ref"`
		DisplayName   string                          `json:"display_name"`
		Enabled       *bool                           `json:"enabled"`
		Constraints   model.WorkloadTargetConstraints `json:"constraints"`
		CreateWebhook *struct {
			ChannelID   string `json:"channel_id"`
			DisplayName string `json:"display_name"`
			Description string `json:"description"`
		} `json:"create_webhook"`
	}
	if !decodeWIJSON(w, r, &req) {
		return
	}
	if !req.Kind.Valid() {
		writeWIErr(w, http.StatusBadRequest, "unsupported target kind")
		return
	}

	actor := c.AppContext.Session().UserId
	targetRef := req.TargetRef
	displayName := req.DisplayName
	if req.Kind == model.TargetKindIncomingWebhook {
		if req.CreateWebhook != nil {
			ch, appErr := c.App.GetChannel(c.AppContext, req.CreateWebhook.ChannelID)
			if appErr != nil {
				writeWIErr(w, http.StatusBadRequest, "channel not found")
				return
			}
			if !wiHasAdminPerm(c) && !c.App.SessionHasPermissionToTeam(*c.AppContext.Session(), ch.TeamId, model.PermissionManageOwnIncomingWebhooks) {
				c.SetPermissionError(model.PermissionManageOwnIncomingWebhooks)
				return
			}
			hook, hErr := c.App.WorkloadIdentityInlineCreateWebhook(
				c.AppContext,
				actor,
				ch.Id,
				req.CreateWebhook.DisplayName,
				req.CreateWebhook.Description,
			)
			if hErr != nil {
				writeWIErr(w, hErr.StatusCode, hErr.Message)
				return
			}
			targetRef = hook.Id
			if displayName == "" {
				displayName = hook.DisplayName
			}
		} else {
			hook, appErr := c.App.GetIncomingWebhook(targetRef)
			if appErr != nil {
				writeWIErr(w, http.StatusBadRequest, "incoming webhook not found")
				return
			}
			if !wiCanManageWebhook(c, hook) {
				c.SetPermissionError(model.PermissionManageOwnIncomingWebhooks)
				return
			}
			if displayName == "" {
				displayName = hook.DisplayName
			}
		}
	}

	now := model.GetMillis()
	enabled := req.Enabled == nil || *req.Enabled
	b := &model.WorkloadTargetBinding{
		ID:          model.NewId(),
		IdentityID:  identity.ID,
		Kind:        req.Kind,
		TargetRef:   targetRef,
		DisplayName: displayName,
		Enabled:     enabled,
		Constraints: req.Constraints,
		CreatedBy:   actor,
		CreatedAt:   now,
		UpdatedAt:   now,
	}
	if err := c.App.Srv().Store().WorkloadIdentity().CreateBinding(c.AppContext, b); err != nil {
		writeWIErr(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeWIJSON(w, http.StatusCreated, c.App.WorkloadIdentityPopulateBindingView(b))
}

func deleteWorkloadIdentityBinding(c *Context, w http.ResponseWriter, r *http.Request) {
	identity := loadManagedWorkloadIdentity(c, w, r)
	if identity == nil {
		return
	}
	ws := c.App.Srv().Store().WorkloadIdentity()
	binding, err := ws.GetBinding(c.AppContext, mux.Vars(r)["binding_id"])
	if err != nil || binding.IdentityID != identity.ID {
		writeWIErr(w, http.StatusNotFound, "binding not found")
		return
	}
	if err := ws.DeleteBinding(c.AppContext, binding.ID); err != nil {
		if _, ok := errors.AsType[*store.ErrNotFound](err); !ok {
			writeWIErr(w, http.StatusInternalServerError, err.Error())
			return
		}
	}
	w.WriteHeader(http.StatusNoContent)
}

func rotateWorkloadIdentityBinding(c *Context, w http.ResponseWriter, r *http.Request) {
	identity := loadManagedWorkloadIdentity(c, w, r)
	if identity == nil {
		return
	}
	ws := c.App.Srv().Store().WorkloadIdentity()
	binding, err := ws.GetBinding(c.AppContext, mux.Vars(r)["binding_id"])
	if err != nil || binding.IdentityID != identity.ID || binding.Kind != model.TargetKindIncomingWebhook {
		writeWIErr(w, http.StatusNotFound, "webhook binding not found")
		return
	}
	if oldHook, hErr := c.App.GetIncomingWebhook(binding.TargetRef); hErr == nil && !wiCanManageWebhook(c, oldHook) {
		c.SetPermissionError(model.PermissionManageOwnIncomingWebhooks)
		return
	}
	updated, appErr := c.App.WorkloadIdentityRotateWebhookBinding(c.AppContext, c.AppContext.Session().UserId, identity.ID, binding.ID)
	if appErr != nil {
		writeWIErr(w, appErr.StatusCode, appErr.Message)
		return
	}
	c.App.WorkloadIdentityAudit(c.AppContext, model.AuditEventWorkloadTargetRotate, c.AppContext.Session().UserId, map[string]any{
		"identity_id": identity.ID,
		"binding_id":  binding.ID,
	})
	writeWIJSON(w, http.StatusOK, c.App.WorkloadIdentityPopulateBindingView(updated))
}

func getWorkloadIdentityPolicy(c *Context, w http.ResponseWriter, r *http.Request) {
	identity := loadManagedWorkloadIdentity(c, w, r)
	if identity == nil {
		return
	}
	_ = c.App.EnsureWorkloadIdentityDefaultPolicy(c.AppContext)
	policies, err := c.App.Srv().Store().WorkloadIdentity().ListPolicies(c.AppContext)
	if err != nil {
		writeWIErr(w, http.StatusInternalServerError, err.Error())
		return
	}
	pol, err := c.App.WorkloadIdentityDecidingPolicy(c.AppContext, policies, identity, model.TargetKindBotLogin)
	if err != nil {
		writeWIErr(w, http.StatusInternalServerError, err.Error())
		return
	}
	if pol == nil {
		writeWIJSON(w, http.StatusOK, map[string]any{})
		return
	}
	writeWIJSON(w, http.StatusOK, pol)
}

func setWorkloadIdentityBotEnforcement(c *Context, w http.ResponseWriter, r *http.Request) {
	identity := loadManagedWorkloadIdentity(c, w, r)
	if identity == nil {
		return
	}
	var req struct {
		UseWorkloadIdentity bool `json:"use_workload_identity"`
	}
	if !decodeWIJSON(w, r, &req) {
		return
	}
	if _, appErr := c.App.WorkloadIdentitySetBotEnforcement(c.AppContext, identity.ID, req.UseWorkloadIdentity); appErr != nil {
		writeWIErr(w, appErr.StatusCode, appErr.Message)
		return
	}
	c.App.WorkloadIdentityAudit(c.AppContext, model.AuditEventWorkloadIdentityUpdate, c.AppContext.Session().UserId, map[string]any{
		"action":                "set_bot_enforcement",
		"identity_id":           identity.ID,
		"use_workload_identity": req.UseWorkloadIdentity,
	})
	writeWorkloadIdentityView(c, w, identity, http.StatusOK)
}

func wiBotOwnedByPlugin(c *Context, b *model.Bot) bool {
	if b.OwnerId == "" {
		return false
	}
	_, appErr := c.App.GetUser(c.AppContext, b.OwnerId)
	return appErr != nil
}

func wiIsManagedBot(c *Context, botUserID string) (bool, error) {
	_, err := c.App.Srv().Store().WorkloadIdentity().GetIdentityByBotUserID(c.AppContext, botUserID)
	if err == nil {
		return true, nil
	}
	if _, ok := errors.AsType[*store.ErrNotFound](err); ok {
		return false, nil
	}
	return false, err
}

func wiUnboundWebhooks(c *Context) ([]*model.IncomingWebhook, error) {
	hooks, appErr := c.App.GetIncomingWebhooksPage(0, 500)
	if appErr != nil {
		return nil, appErr
	}
	bindings, err := c.App.Srv().Store().WorkloadIdentity().ListBindingsByKind(c.AppContext, model.TargetKindIncomingWebhook)
	if err != nil {
		return nil, err
	}
	bound := make(map[string]bool, len(bindings))
	for _, b := range bindings {
		bound[b.TargetRef] = true
	}
	out := make([]*model.IncomingWebhook, 0, len(hooks))
	for _, h := range hooks {
		if h.DeleteAt != 0 || bound[h.Id] {
			continue
		}
		if !wiCanManageWebhook(c, h) {
			continue
		}
		out = append(out, h)
	}
	return out, nil
}

func listUnmanagedWorkloadObjects(c *Context, w http.ResponseWriter, _ *http.Request) {
	if !wiHasAnyIntegrationsPerm(c) {
		c.SetPermissionError(model.PermissionManageWorkloadIdentities)
		return
	}
	bots, appErr := c.App.GetBots(c.AppContext, &model.BotGetOptions{PerPage: 200})
	if appErr != nil {
		writeWIErr(w, http.StatusInternalServerError, appErr.Message)
		return
	}
	sess := *c.AppContext.Session()
	unmanagedBots := make([]workloadUnmanagedBot, 0, len(bots))
	for _, b := range bots {
		if b.DeleteAt != 0 {
			continue
		}
		if !wiHasAdminPerm(c) && c.App.SessionHasPermissionToManageBot(c.AppContext, sess, b.UserId) != nil {
			continue
		}
		managed, err := wiIsManagedBot(c, b.UserId)
		if err != nil {
			writeWIErr(w, http.StatusInternalServerError, err.Error())
			return
		}
		if managed {
			continue
		}
		pluginOwned := wiBotOwnedByPlugin(c, b)
		ub := workloadUnmanagedBot{
			UserID:      b.UserId,
			Username:    b.Username,
			DisplayName: b.DisplayName,
			Description: b.Description,
			Adoptable:   !pluginOwned,
		}
		if pluginOwned {
			ub.Reason = "Owned by a plugin"
		}
		unmanagedBots = append(unmanagedBots, ub)
	}

	hooks, err := wiUnboundWebhooks(c)
	if err != nil {
		writeWIErr(w, http.StatusInternalServerError, err.Error())
		return
	}
	webhooks := make([]workloadUnmanagedWebhook, 0, len(hooks))
	for _, h := range hooks {
		ref, rErr := c.App.WorkloadIdentityWebhookHMACRef(h.Id)
		if rErr != nil {
			writeWIErr(w, http.StatusInternalServerError, "failed to compute webhook reference")
			return
		}
		webhooks = append(webhooks, workloadUnmanagedWebhook{
			Ref:         ref,
			DisplayName: h.DisplayName,
			ChannelID:   h.ChannelId,
			TeamID:      h.TeamId,
		})
	}
	writeWIJSON(w, http.StatusOK, map[string]any{"bots": unmanagedBots, "webhooks": webhooks})
}

func adoptUnmanagedWebhook(c *Context, w http.ResponseWriter, r *http.Request) {
	if !wiHasAnyIntegrationsPerm(c) {
		c.SetPermissionError(model.PermissionManageOwnIncomingWebhooks)
		return
	}
	var req struct {
		IdentityID string `json:"identity_id"`
	}
	if !decodeWIJSON(w, r, &req) {
		return
	}
	ws := c.App.Srv().Store().WorkloadIdentity()
	identity, err := ws.GetIdentity(c.AppContext, req.IdentityID)
	if err != nil {
		writeWIErr(w, http.StatusBadRequest, "identity not found")
		return
	}
	if !wiCanManageIdentity(c, identity) {
		c.SetPermissionError(model.PermissionManageWorkloadIdentities)
		return
	}

	hooks, err := wiUnboundWebhooks(c)
	if err != nil {
		writeWIErr(w, http.StatusInternalServerError, err.Error())
		return
	}
	ref := mux.Vars(r)["ref"]
	var matched *model.IncomingWebhook
	for _, h := range hooks {
		hRef, rErr := c.App.WorkloadIdentityWebhookHMACRef(h.Id)
		if rErr != nil {
			writeWIErr(w, http.StatusInternalServerError, "failed to compute webhook reference")
			return
		}
		if hmac.Equal([]byte(hRef), []byte(ref)) {
			matched = h
			break
		}
	}
	if matched == nil {
		writeWIErr(w, http.StatusNotFound, "webhook not found or already managed")
		return
	}

	// Adopt intentionally does NOT set UseWorkloadIdentity so the legacy /hooks/{id} URL keeps working until rotation.
	now := model.GetMillis()
	b := &model.WorkloadTargetBinding{
		ID:          model.NewId(),
		IdentityID:  identity.ID,
		Kind:        model.TargetKindIncomingWebhook,
		TargetRef:   matched.Id,
		DisplayName: matched.DisplayName,
		Enabled:     true,
		CreatedBy:   c.AppContext.Session().UserId,
		CreatedAt:   now,
		UpdatedAt:   now,
	}
	if err := ws.CreateBinding(c.AppContext, b); err != nil {
		writeWIErr(w, http.StatusInternalServerError, err.Error())
		return
	}
	c.App.WorkloadIdentityAudit(c.AppContext, model.AuditEventWorkloadTargetCreate, c.AppContext.Session().UserId, map[string]any{
		"action":      "adopt_webhook",
		"identity_id": identity.ID,
		"binding_id":  b.ID,
	})
	writeWIJSON(w, http.StatusCreated, c.App.WorkloadIdentityPopulateBindingView(b))
}

func listManagedWorkloadObjects(c *Context, w http.ResponseWriter, _ *http.Request) {
	if !wiHasAnyIntegrationsPerm(c) {
		c.SetPermissionError(model.PermissionManageWorkloadIdentities)
		return
	}
	ws := c.App.Srv().Store().WorkloadIdentity()
	identities, err := ws.ListIdentities(c.AppContext)
	if err != nil {
		writeWIErr(w, http.StatusInternalServerError, err.Error())
		return
	}
	type managedBotInfo struct {
		IdentityID          string `json:"identity_id"`
		IdentityName        string `json:"identity_name"`
		UseWorkloadIdentity bool   `json:"use_workload_identity"`
	}
	bots := map[string]managedBotInfo{}
	for _, ident := range identities {
		if ident.BotUserID == "" {
			continue
		}
		var enforced bool
		if bot, bErr := c.App.Srv().Store().Bot().Get(ident.BotUserID, true); bErr == nil && bot != nil {
			enforced = bot.UseWorkloadIdentity
		}
		bots[ident.BotUserID] = managedBotInfo{
			IdentityID:          ident.ID,
			IdentityName:        ident.Name,
			UseWorkloadIdentity: enforced,
		}
	}
	writeWIJSON(w, http.StatusOK, map[string]any{"bots": bots})
}
