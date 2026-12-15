// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

package oidc

import (
	"context"
	"fmt"
	"slices"
	"time"

	"github.com/golang-jwt/jwt/v5"

	"github.com/mattermost/mattermost/server/public/model"
	"github.com/mattermost/mattermost/server/v8/channels/app/workloadidentity/trust"
)

const (
	CheckPass = "pass"
	CheckFail = "fail"
	CheckSkip = "skip"
)

// Check is one step of a dry-run trust evaluation.
type Check struct {
	Name   string `json:"name"`
	Result string `json:"result"`
	Detail string `json:"detail"`
}

// Diagnose runs every trust step against a token without storing anything or consuming its replay claim.
func (v *Verifier) Diagnose(ctx context.Context, rawToken string, issuer *model.WorkloadIssuer, audience string, cfg *model.WorkloadOIDCMethodConfig) []Check {
	claims := jwt.MapClaims{}
	if _, _, err := jwt.NewParser().ParseUnverified(rawToken, claims); err != nil {
		return []Check{{Name: "Token format", Result: CheckFail, Detail: "Not a JWT: " + err.Error()}}
	}
	now := v.nowFunc()
	checks := []Check{{Name: "Token format", Result: CheckPass, Detail: "Parsed as a JWT"}}

	iss, _ := claims.GetIssuer()
	if iss == issuer.IssuerURL {
		checks = append(checks, Check{Name: "Issuer", Result: CheckPass, Detail: iss})
	} else {
		checks = append(checks, Check{Name: "Issuer", Result: CheckFail, Detail: fmt.Sprintf("Token issuer %q does not match %q", iss, issuer.IssuerURL)})
	}

	alg, _ := jwtAlg(rawToken)
	if isAllowedAlg(alg, effectiveAllowedAlgs(issuer.AllowedAlgs)) {
		checks = append(checks, Check{Name: "Signing algorithm", Result: CheckPass, Detail: alg})
	} else {
		checks = append(checks, Check{Name: "Signing algorithm", Result: CheckFail, Detail: fmt.Sprintf("%q is not allowed", alg)})
	}

	aud, _ := claims.GetAudience()
	if slices.Contains(aud, audience) {
		checks = append(checks, Check{Name: "Audience", Result: CheckPass, Detail: audience})
	} else {
		checks = append(checks, Check{Name: "Audience", Result: CheckFail, Detail: fmt.Sprintf("Token audience %v does not include %q", aud, audience)})
	}

	exp, err := claims.GetExpirationTime()
	switch {
	case err != nil || exp == nil:
		checks = append(checks, Check{Name: "Expiry", Result: CheckFail, Detail: "Token has no expiry"})
	case now.After(exp.Time.Add(v.clockSkew)):
		checks = append(checks, Check{Name: "Expiry", Result: CheckFail, Detail: "Token has expired"})
	default:
		checks = append(checks, Check{Name: "Expiry", Result: CheckPass, Detail: "Valid until " + exp.Time.UTC().Format(time.RFC3339)})
	}

	verified, verr := v.Verify(ctx, rawToken, issuer, audience)
	if verr != nil {
		checks = append(checks, Check{Name: "Signature and key", Result: CheckFail, Detail: verr.Error()})
		checks = append(checks, Check{Name: "Subject and claims", Result: CheckSkip, Detail: "Skipped because the signature did not verify"})
		return checks
	}
	checks = append(checks, Check{Name: "Signature and key", Result: CheckPass, Detail: "Verified against the issuer's published keys"})

	if cfg == nil {
		checks = append(checks, Check{Name: "Subject and claims", Result: CheckSkip, Detail: "No method configured yet"})
		return checks
	}
	match := trust.MatchOIDCMethod(cfg, verified.Subject, verified.Claims)
	if match.Matched {
		checks = append(checks, Check{Name: "Subject and claims", Result: CheckPass, Detail: "Matches " + cfg.SubjectValue})
	} else {
		checks = append(checks, Check{Name: "Subject and claims", Result: CheckFail, Detail: match.Reason})
	}
	return checks
}

// ChecksPassed reports whether every check passed.
func ChecksPassed(checks []Check) bool {
	for _, c := range checks {
		if c.Result != CheckPass {
			return false
		}
	}
	return true
}

func jwtAlg(rawToken string) (string, error) {
	tok, _, err := jwt.NewParser().ParseUnverified(rawToken, jwt.MapClaims{})
	if err != nil {
		return "", err
	}
	alg, _ := tok.Header["alg"].(string)
	return alg, nil
}
