// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {expect, test} from '@mattermost/playwright-lib';

/**
 * @objective Verify the end-to-end Workload Identities admin flow:
 *  - Add a trusted OIDC issuer in System Console > Workload Identities > Trusted Issuers
 *  - Create a workload identity with an inline bot (no static token) under Integrations > Workload Identities
 *  - Add a federated OIDC authentication method
 *  - Adopt an unmanaged incoming webhook, verify "Legacy URL still active", and rotate it
 */
test('manages trusted issuers, inline bot identities, federated methods, and adopted webhooks', {tag: '@integrations'}, async ({pw}) => {
    await pw.ensureFeatureFlag('WorkloadIdentities', true);

    const {adminUser, adminClient, team, channel} = await pw.initSetup();
    const hook = await adminClient.createIncomingWebhook({
        channel_id: channel.id,
        display_name: 'Legacy Deploy Hook',
        description: 'Pre-existing webhook for adoption test',
    });

    const {page} = await pw.testBrowser.login(adminUser);

    // 1. Add a trusted issuer in System Console > Workload Identities > Trusted Issuers
    await page.goto('/admin_console/workload_identities/issuers');
    await page.getByTestId('wi-add-issuer').click();
    await page.getByTestId('wi-template-github_actions').click();
    await page.getByTestId('wi-issuer-name').fill('GitHub Actions E2E');
    await page.getByTestId('wi-issuer-save').click();
    await expect(page.getByTestId('wi-issuers-table')).toContainText('GitHub Actions E2E');

    // 2. Open Integrations > Workload Identities and create an identity with a new bot inline
    await page.goto(`/${team.name}/integrations/workload_identities`);
    await page.getByTestId('wi-add-identity').click();
    const suffix = pw.random.id();
    const botUsername = `wi-bot-${suffix}`;
    await page.getByTestId('wi-identity-name').fill(`CI Bot ${suffix}`);
    await page.getByTestId('wi-bot-username').fill(botUsername);
    await page.getByTestId('wi-identity-save').click();

    await expect(page.getByTestId('wi-page')).toContainText(`CI Bot ${suffix}`);
    await expect(page.getByTestId('wi-page')).toContainText(`@${botUsername}`);
    await expect(page.getByTestId('wi-page')).toContainText('Workload identity only');

    // 3. Add a federated OIDC method pointing at the trusted issuer
    await page.getByTestId('wi-add-method').click();
    await page.getByTestId('wi-method-name').fill('GitHub Main Branch');
    await page.getByTestId('wi-method-param-repository').fill('acme/app');
    await page.getByTestId('wi-method-param-ref').fill('refs/heads/main');
    await page.getByTestId('wi-method-save').click();
    await expect(page.getByTestId('wi-methods-table')).toContainText('GitHub Main Branch');

    // 4. Adopt the unmanaged incoming webhook and verify "Legacy URL still active"
    await page.getByRole('radio', {name: 'Adopt existing'}).click();
    await page.getByTestId('wi-adopt-webhook-submit').click();
    await expect(page.getByTestId('wi-bindings-table')).toContainText('Legacy Deploy Hook');
    await expect(page.getByTestId('wi-bindings-table')).toContainText('Legacy URL still active');

    // Guardrail: raw webhook ID must never appear in the DOM
    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toContain(hook.id);

    // 5. Rotate the adopted webhook to disable the legacy /hooks/{id} URL
    const rotateBtn = page.locator('[data-testid^="wi-rotate-binding-"]').first();
    await rotateBtn.click();
    await expect(page.getByTestId('wi-bindings-table')).toContainText('Legacy URL disabled');
});
