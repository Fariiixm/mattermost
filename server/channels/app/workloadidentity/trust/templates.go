// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

package trust

import (
	"fmt"
	"strings"

	"github.com/mattermost/mattermost/server/public/model"
)

// Rule is one row of the plain-language trust table shown to administrators.
type Rule struct {
	Check string `json:"check"`
	Must  string `json:"must"`
}

// Built is the method config and trust table produced from a template.
type Built struct {
	Config *model.WorkloadOIDCMethodConfig `json:"config"`
	Rules  []Rule                          `json:"rules"`
}

// TemplateField describes one input a template asks for.
type TemplateField struct {
	Key      string   `json:"key"`
	Label    string   `json:"label"`
	Required bool     `json:"required"`
	Options  []string `json:"options,omitempty"`
}

// TemplateInfo describes a template for the add-method form.
type TemplateInfo struct {
	ID     model.WorkloadIssuerTemplate `json:"id"`
	Name   string                       `json:"name"`
	Issuer string                       `json:"issuer"`
	Fields []TemplateField              `json:"fields"`
}

// Templates lists the built-in issuer templates in display order.
func Templates() []TemplateInfo {
	return []TemplateInfo{
		{ID: model.WorkloadIssuerTemplateGitHubActions, Name: "GitHub Actions", Issuer: "https://token.actions.githubusercontent.com", Fields: []TemplateField{
			{Key: "org", Label: "Organization", Required: true},
			{Key: "repo", Label: "Repository", Required: true},
			{Key: "ref_kind", Label: "Runs from", Required: true, Options: []string{"environment", "branch", "tag"}},
			{Key: "ref_value", Label: "Environment, branch, or tag", Required: true},
		}},
		{ID: model.WorkloadIssuerTemplateGitLabCI, Name: "GitLab CI", Issuer: "https://gitlab.com", Fields: []TemplateField{
			{Key: "project_path", Label: "Project path", Required: true},
			{Key: "ref_kind", Label: "Ref type", Required: true, Options: []string{"branch", "tag"}},
			{Key: "ref_value", Label: "Branch or tag", Required: true},
			{Key: "protected", Label: "Protected ref only", Options: []string{"false", "true"}},
		}},
		{ID: model.WorkloadIssuerTemplateEntraID, Name: "Microsoft Entra ID", Issuer: "https://login.microsoftonline.com/<tenant>/v2.0", Fields: []TemplateField{
			{Key: "tenant_id", Label: "Tenant ID", Required: true},
			{Key: "app_id", Label: "Application (client) ID", Required: true},
		}},
		{ID: model.WorkloadIssuerTemplateKubernetes, Name: "Kubernetes service account", Issuer: "Your cluster's issuer URL", Fields: []TemplateField{
			{Key: "namespace", Label: "Namespace", Required: true},
			{Key: "service_account", Label: "Service account", Required: true},
		}},
		{ID: model.WorkloadIssuerTemplateSPIFFE, Name: "SPIFFE ID (mapped to generic)", Issuer: "Your SPIFFE trust domain issuer", Fields: []TemplateField{
			{Key: "subject", Label: "SPIFFE ID", Required: true},
		}},
		{ID: model.WorkloadIssuerTemplateGenericOIDC, Name: "Generic OIDC", Issuer: "Any OIDC issuer", Fields: []TemplateField{
			{Key: "subject", Label: "Subject", Required: true},
			{Key: "subject_match", Label: "Subject match", Options: []string{"exact", "pattern"}},
		}},
	}
}

// Build turns template inputs into a method config and its trust table. Missing required fields are errors.
func Build(tpl model.WorkloadIssuerTemplate, issuerID string, params map[string]string, audience string) (*Built, error) {
	get := func(key string) string { return strings.TrimSpace(params[key]) }
	for _, t := range Templates() {
		if t.ID != tpl {
			continue
		}
		for _, f := range t.Fields {
			if f.Required && get(f.Key) == "" {
				return nil, fmt.Errorf("%s is required", f.Label)
			}
		}
	}
	cfg := &model.WorkloadOIDCMethodConfig{
		IssuerID:     issuerID,
		Audience:     audience,
		SubjectMatch: model.WorkloadSubjectMatchExact,
	}
	var rules []Rule
	switch tpl {
	case model.WorkloadIssuerTemplateGitHubActions:
		org, repo, kind, value := get("org"), get("repo"), get("ref_kind"), get("ref_value")
		var subject string
		switch kind {
		case "environment":
			subject = fmt.Sprintf("repo:%s/%s:environment:%s", org, repo, value)
		case "branch":
			subject = fmt.Sprintf("repo:%s/%s:ref:refs/heads/%s", org, repo, value)
		case "tag":
			subject = fmt.Sprintf("repo:%s/%s:ref:refs/tags/%s", org, repo, value)
		default:
			return nil, fmt.Errorf("unsupported GitHub ref kind %q", kind)
		}
		cfg.SubjectValue = subject
		cfg.PinClaims = []string{"repository_id", "repository_owner_id"}
		rules = []Rule{
			{Check: "Issuer", Must: "is token.actions.githubusercontent.com"},
			{Check: "Audience", Must: "is " + audience},
			{Check: "Subject", Must: "is " + subject},
			{Check: "Repository ID", Must: "is pinned on first use"},
			{Check: "Owner ID", Must: "is pinned on first use"},
		}
	case model.WorkloadIssuerTemplateGitLabCI:
		path, kind, value := get("project_path"), get("ref_kind"), get("ref_value")
		subject := fmt.Sprintf("project_path:%s:ref_type:%s:ref:%s", path, kind, value)
		cfg.SubjectValue = subject
		cfg.PinClaims = []string{"project_id"}
		rules = []Rule{
			{Check: "Audience", Must: "is " + audience},
			{Check: "Subject", Must: "is " + subject},
			{Check: "Project ID", Must: "is pinned on first use"},
		}
		if get("protected") == "true" {
			cfg.ClaimConditions = []model.WorkloadClaimCondition{{Claim: "ref_protected", Operator: model.WorkloadClaimOpEquals, Values: []string{"true"}}}
			rules = append(rules, Rule{Check: "Ref protection", Must: "is true"})
		}
	case model.WorkloadIssuerTemplateEntraID:
		tenant, app := get("tenant_id"), get("app_id")
		cfg.SubjectValue = app
		cfg.ClaimConditions = []model.WorkloadClaimCondition{{Claim: "tid", Operator: model.WorkloadClaimOpEquals, Values: []string{tenant}}}
		cfg.PinClaims = []string{"oid"}
		rules = []Rule{
			{Check: "Audience", Must: "is " + audience},
			{Check: "Tenant", Must: "is " + tenant},
			{Check: "Application", Must: "is " + app},
			{Check: "Object ID", Must: "is pinned on first use"},
		}
	case model.WorkloadIssuerTemplateKubernetes:
		subject := fmt.Sprintf("system:serviceaccount:%s:%s", get("namespace"), get("service_account"))
		cfg.SubjectValue = subject
		rules = []Rule{
			{Check: "Audience", Must: "is " + audience},
			{Check: "Subject", Must: "is " + subject},
		}
	case model.WorkloadIssuerTemplateSPIFFE, model.WorkloadIssuerTemplateGenericOIDC:
		cfg.SubjectValue = get("subject")
		if get("subject_match") == string(model.WorkloadSubjectMatchPattern) {
			cfg.SubjectMatch = model.WorkloadSubjectMatchPattern
		}
		rules = []Rule{
			{Check: "Audience", Must: "is " + audience},
			{Check: "Subject", Must: describeSubject(cfg)},
		}
	default:
		return nil, fmt.Errorf("unknown template %q", tpl)
	}
	cfg.TemplateParams = map[string]string{}
	for k, v := range params {
		cfg.TemplateParams[k] = v
	}
	if err := ValidateOIDCConfig(cfg); err != nil {
		return nil, err
	}
	return &Built{Config: cfg, Rules: rules}, nil
}

func describeSubject(cfg *model.WorkloadOIDCMethodConfig) string {
	if cfg.SubjectMatch == model.WorkloadSubjectMatchPattern {
		return "matches " + cfg.SubjectValue
	}
	return "is " + cfg.SubjectValue
}
