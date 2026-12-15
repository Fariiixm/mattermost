// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

package exchange

import (
	"context"
	"fmt"

	"github.com/mattermost/mattermost/server/v8/channels/app/workloadidentity/owners"
	"github.com/mattermost/mattermost/server/v8/channels/app/workloadidentity/policy"
	"github.com/mattermost/mattermost/server/public/model"
)

// OwnerDirectory reports how many of an identity's owners are still active, and the groups they belong to.
type OwnerDirectory interface {
	ActiveOwners(ctx context.Context, identityID string) (activeOwners int, groups []string, err error)
}

// Reconcile recomputes an identity's status from its owners and the policy that applies to it.
// Becoming suspended revokes all of the identity's credentials.
func (s *Service) Reconcile(ctx context.Context, identity *model.WorkloadIdentity) error {
	_, err := s.reconcileWithPolicy(ctx, identity, model.TargetKindBotLogin)
	return err
}

func (s *Service) reconcileWithPolicy(ctx context.Context, identity *model.WorkloadIdentity, target model.TargetKind) (*model.WorkloadPolicy, error) {
	policies, err := s.policies.ListPolicies(ctx)
	if err != nil {
		return nil, fmt.Errorf("failed to load policies: %w", err)
	}
	active, groups, err := s.owners.ActiveOwners(ctx, identity.ID)
	if err != nil {
		return nil, fmt.Errorf("failed to load owners: %w", err)
	}
	selected := policy.Select(policies, policy.Subject{Identity: identity, OwnerGroups: groups, TargetKind: target})
	rules := model.WorkloadOwnerRules{MinOwners: 1}
	if selected != nil {
		rules = selected.OwnerRules
	}

	now := s.clock.Now().UnixMilli()
	res := owners.Evaluate(owners.Input{
		Status:           identity.Status,
		StatusReason:     identity.StatusReason,
		SuspendedByAdmin: identity.SuspendedByAdmin,
		DegradedSince:    identity.DegradedSince,
		ActiveOwners:     active,
		Rules:            rules,
		NowMillis:        now,
	})
	if res.Status == identity.Status && res.Reason == identity.StatusReason && res.DegradedSince == identity.DegradedSince {
		return selected, nil
	}

	wasSuspended := identity.Status == model.WorkloadIdentityStatusSuspended
	identity.Status = res.Status
	identity.StatusReason = res.Reason
	identity.DegradedSince = res.DegradedSince
	identity.UpdatedAt = now
	if err := s.identities.UpdateIdentity(ctx, identity); err != nil {
		return nil, fmt.Errorf("failed to update identity status: %w", err)
	}
	if res.Status == model.WorkloadIdentityStatusSuspended && !wasSuspended {
		if err := s.RevokeIdentityTokens(ctx, identity.ID); err != nil {
			return nil, err
		}
	}
	return selected, nil
}

// RevokeIdentityTokens revokes every credential for an identity: exchange-issued bot tokens,
// adopted static bot PATs, bot sessions, and direct webhook JWTs issued at or before now.
func (s *Service) RevokeIdentityTokens(ctx context.Context, identityID string) error {
	now := s.clock.Now().UnixMilli()

	live, err := s.tokens.ListActiveTokensByIdentity(ctx, identityID, now)
	if err != nil {
		return fmt.Errorf("failed to list live tokens: %w", err)
	}
	for _, t := range live {
		if err := s.tokenIssuer.RevokeBotToken(ctx, t.ExternalTokenID); err != nil {
			return fmt.Errorf("failed to revoke token %s: %w", t.ID, err)
		}
	}
	if err := s.tokens.MarkAllIdentityTokensRevoked(ctx, identityID, now); err != nil {
		return fmt.Errorf("failed to mark tokens revoked: %w", err)
	}

	methods, err := s.methods.ListMethodsByIdentity(ctx, identityID)
	if err != nil {
		return fmt.Errorf("failed to list methods for revocation: %w", err)
	}
	for _, m := range methods {
		if m.Type != model.WorkloadAuthMethodStaticToken || m.StaticConfig == nil {
			continue
		}
		if m.StaticConfig.SourceKind == "bot_token" && m.StaticConfig.TokenID != "" {
			if err := s.tokenIssuer.RevokeBotToken(ctx, m.StaticConfig.TokenID); err != nil {
				return fmt.Errorf("failed to revoke adopted static token %s: %w", m.StaticConfig.TokenID, err)
			}
		}
	}

	identity, err := s.identities.GetIdentity(ctx, identityID)
	if err != nil {
		return fmt.Errorf("failed to load identity for revocation: %w", err)
	}
	if identity.BotUserID != "" {
		if err := s.tokenIssuer.RevokeBotSessions(ctx, identity.BotUserID); err != nil {
			return fmt.Errorf("failed to revoke bot sessions: %w", err)
		}
	}
	identity.TokensRevokedBefore = now
	identity.UpdatedAt = now
	if err := s.identities.UpdateIdentity(ctx, identity); err != nil {
		return fmt.Errorf("failed to record token revocation cutoff: %w", err)
	}
	return nil
}

// ReconcileAll recomputes every identity; the periodic job and owner-deactivation hook use it.
func (s *Service) ReconcileAll(ctx context.Context) error {
	identities, err := s.identities.ListIdentities(ctx)
	if err != nil {
		return err
	}
	for _, id := range identities {
		if err := s.Reconcile(ctx, id); err != nil {
			return err
		}
	}
	return nil
}
