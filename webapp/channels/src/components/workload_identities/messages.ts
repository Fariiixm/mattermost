// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {defineMessages} from 'react-intl';

export const WI_MESSAGES = defineMessages({
    'wi.nav.identities': {
        id: 'wi.nav.identities',
        defaultMessage: 'Workload Identities',
        description: 'Page title and navigation label for Workload Identities under Integrations.',
    },
    'wi.nav.issuers': {
        id: 'wi.nav.issuers',
        defaultMessage: 'Trusted Issuers',
        description: 'Page title and System Console sidebar label for Trusted Issuers under Workload Identities.',
    },
    'wi.nav.policies': {
        id: 'wi.nav.policies',
        defaultMessage: 'Workload Policies',
        description: 'Page title and System Console sidebar label for Workload Policies under Workload Identities.',
    },
    'wi.nav.activity': {
        id: 'wi.nav.activity',
        defaultMessage: 'Workload Activity Log',
        description: 'Page title and System Console sidebar label for the Workload Activity Log.',
    },
    'wi.common.never': {
        id: 'wi.common.never',
        defaultMessage: 'Never',
        description: 'Shown in timestamp cells when a workload identity, method, or issuer has never been used or tested.',
    },
    'wi.common.edit': {
        id: 'wi.common.edit',
        defaultMessage: 'Edit',
        description: 'Button label to edit a workload identity issuer or policy.',
    },
    'wi.common.delete': {
        id: 'wi.common.delete',
        defaultMessage: 'Delete',
        description: 'Button label to delete a workload identity, method, issuer, or policy.',
    },
    'wi.common.remove': {
        id: 'wi.common.remove',
        defaultMessage: 'Remove',
        description: 'Button label to remove a target binding or owner from a workload identity.',
    },
    'wi.common.save': {
        id: 'wi.common.save',
        defaultMessage: 'Save',
        description: 'Primary submit button label on workload identity edit forms.',
    },
    'wi.common.create': {
        id: 'wi.common.create',
        defaultMessage: 'Create',
        description: 'Primary submit button label when creating a new workload identity.',
    },
    'wi.common.cancel': {
        id: 'wi.common.cancel',
        defaultMessage: 'Cancel',
        description: 'Secondary button label to cancel a workload identity form.',
    },
    'wi.common.back': {
        id: 'wi.common.back',
        defaultMessage: 'Back',
        description: 'Back button label on workload identity detail and editor pages.',
    },
    'wi.common.copy': {
        id: 'wi.common.copy',
        defaultMessage: 'Copy',
        description: 'Button label to copy a workload identity Caller URL or setup snippet.',
    },
    'wi.common.copied': {
        id: 'wi.common.copied',
        defaultMessage: 'Copied',
        description: 'Confirmation label shown briefly after copying a value in Workload Identities.',
    },
    'wi.common.optional': {
        id: 'wi.common.optional',
        defaultMessage: 'optional',
        description: 'Badge or hint marking an optional field in Workload Identities forms.',
    },
    'wi.status.active': {
        id: 'wi.status.active',
        defaultMessage: 'Active',
        description: 'Status tag indicating an active workload identity, owner, or authentication method.',
    },
    'wi.status.degraded': {
        id: 'wi.status.degraded',
        defaultMessage: 'Degraded',
        description: 'Status tag indicating a workload identity has fewer active owners than its policy requires.',
    },
    'wi.status.suspended': {
        id: 'wi.status.suspended',
        defaultMessage: 'Suspended',
        description: 'Status tag indicating a workload identity or authentication method is suspended and refuses requests.',
    },
    'wi.status.disabled': {
        id: 'wi.status.disabled',
        defaultMessage: 'Disabled',
        description: 'Status tag indicating a disabled workload identity resource.',
    },
    'wi.issuers.intro': {
        id: 'wi.issuers.intro',
        defaultMessage: 'Trusted issuers are the identity providers whose tokens a workload may present. Each federated method points at one issuer.',
        description: 'Introductory description at the top of the Trusted Issuers page in System Console.',
    },
    'wi.issuers.add': {
        id: 'wi.issuers.add',
        defaultMessage: 'Add trusted issuer',
        description: 'Button label and page heading to create a new trusted OIDC issuer.',
    },
    'wi.issuers.panel_title': {
        id: 'wi.issuers.panel_title',
        defaultMessage: 'Trusted issuers',
        description: 'Panel heading for the list of configured trusted OIDC issuers.',
    },
    'wi.issuers.empty_title': {
        id: 'wi.issuers.empty_title',
        defaultMessage: 'No trusted issuers yet',
        description: 'Empty state heading when no trusted issuers have been added.',
    },
    'wi.issuers.empty_description': {
        id: 'wi.issuers.empty_description',
        defaultMessage: "Add the identity provider that issues your workloads' tokens, such as GitHub Actions or your own OIDC server.",
        description: 'Empty state description explaining what trusted issuers are.',
    },
    'wi.issuers.col_name': {
        id: 'wi.issuers.col_name',
        defaultMessage: 'Issuer',
        description: 'Column header for the trusted issuer name and URL.',
    },
    'wi.issuers.col_used_by': {
        id: 'wi.issuers.col_used_by',
        defaultMessage: 'Used by',
        description: 'Column header showing how many authentication methods reference a trusted issuer.',
    },
    'wi.issuers.col_last_test': {
        id: 'wi.issuers.col_last_test',
        defaultMessage: 'Last test',
        description: 'Column header showing when a trusted issuer key check was last run.',
    },
    'wi.issuers.used_by': {
        id: 'wi.issuers.used_by',
        defaultMessage: '{count} methods',
        description: 'Cell text showing the number of authentication methods using a trusted issuer; {count} is an integer.',
    },
    'wi.issuers.test': {
        id: 'wi.issuers.test',
        defaultMessage: 'Test',
        description: 'Action button label to test OIDC discovery or JWKS loading for a trusted issuer.',
    },
    'wi.issuers.test_ok': {
        id: 'wi.issuers.test_ok',
        defaultMessage: 'Issuer keys loaded ({count} keys).',
        description: 'Success notice after testing a trusted issuer; {count} is the number of public keys fetched.',
    },
    'wi.issuers.test_failed': {
        id: 'wi.issuers.test_failed',
        defaultMessage: 'Issuer test failed',
        description: 'Error prefix shown when testing a trusted issuer fails.',
    },
    'wi.issuers.delete_confirm': {
        id: 'wi.issuers.delete_confirm',
        defaultMessage: 'Delete the trusted issuer {name}?',
        description: 'Confirmation prompt before deleting a trusted issuer; {name} is the issuer display name.',
    },
    'wi.issuers.edit_title': {
        id: 'wi.issuers.edit_title',
        defaultMessage: 'Edit trusted issuer',
        description: 'Page title when editing an existing trusted issuer.',
    },
    'wi.issuers.form_title': {
        id: 'wi.issuers.form_title',
        defaultMessage: 'Issuer details',
        description: 'Panel heading on the create/edit trusted issuer form.',
    },
    'wi.issuers.field_name': {
        id: 'wi.issuers.field_name',
        defaultMessage: 'Name',
        description: 'Form label for the display name of a trusted issuer.',
    },
    'wi.issuers.field_template': {
        id: 'wi.issuers.field_template',
        defaultMessage: 'Template',
        description: 'Form label for choosing the provider template (GitHub Actions, GitLab CI, etc.) of a trusted issuer.',
    },
    'wi.issuers.field_url': {
        id: 'wi.issuers.field_url',
        defaultMessage: 'Issuer URL',
        description: 'Form label for the OIDC issuer URL (iss claim).',
    },
    'wi.issuers.field_keys': {
        id: 'wi.issuers.field_keys',
        defaultMessage: 'Public keys',
        description: 'Form label for choosing how public signing keys are obtained for a trusted issuer.',
    },
    'wi.issuers.keys_discovery': {
        id: 'wi.issuers.keys_discovery',
        defaultMessage: 'Discover from the issuer (recommended)',
        description: 'Dropdown option to fetch JWKS via OIDC discovery (.well-known/openid-configuration).',
    },
    'wi.issuers.keys_jwks_url': {
        id: 'wi.issuers.keys_jwks_url',
        defaultMessage: 'JWKS URL',
        description: 'Dropdown option to fetch public signing keys from an explicit JWKS URL.',
    },
    'wi.issuers.keys_uploaded': {
        id: 'wi.issuers.keys_uploaded',
        defaultMessage: 'Uploaded JWKS',
        description: 'Dropdown option to supply a static JWKS JSON document directly.',
    },
    'wi.issuers.field_jwks_url': {
        id: 'wi.issuers.field_jwks_url',
        defaultMessage: 'JWKS URL',
        description: 'Input label for the explicit JWKS endpoint URL.',
    },
    'wi.issuers.field_uploaded': {
        id: 'wi.issuers.field_uploaded',
        defaultMessage: 'JWKS JSON',
        description: 'Textarea label for pasting a JSON Web Key Set document.',
    },
    'wi.issuers.field_algs': {
        id: 'wi.issuers.field_algs',
        defaultMessage: 'Allowed signing algorithms (comma separated)',
        description: 'Input label for comma-separated JWT signing algorithms such as RS256 and ES256.',
    },
    'wi.issuers.field_audience': {
        id: 'wi.issuers.field_audience',
        defaultMessage: 'Default audience',
        description: 'Input label for the default expected aud claim on tokens from this issuer.',
    },
    'wi.issuers.field_enabled': {
        id: 'wi.issuers.field_enabled',
        defaultMessage: 'Enabled',
        description: 'Switch label to enable or disable a trusted issuer.',
    },
    'wi.identities.add': {
        id: 'wi.identities.add',
        defaultMessage: 'Add workload identity',
        description: 'Primary button and page title to create a new workload identity.',
    },
    'wi.identities.intro': {
        id: 'wi.identities.intro',
        defaultMessage: 'A workload identity lets an automation authenticate with short-lived federated tokens from a trusted issuer instead of static secrets.',
        description: 'Introductory description at the top of the Workload Identities page under Integrations.',
    },
    'wi.identities.panel_title': {
        id: 'wi.identities.panel_title',
        defaultMessage: 'Workload identities',
        description: 'Panel heading for the list of managed workload identities.',
    },
    'wi.identities.empty_title': {
        id: 'wi.identities.empty_title',
        defaultMessage: 'No workload identities yet',
        description: 'Empty state heading when no workload identities have been created.',
    },
    'wi.identities.empty_description': {
        id: 'wi.identities.empty_description',
        defaultMessage: 'Create one for each automation, then add the federated method its workload will sign in with.',
        description: 'Empty state description encouraging admins to create a workload identity.',
    },
    'wi.identities.col_name': {
        id: 'wi.identities.col_name',
        defaultMessage: 'Identity',
        description: 'Column header for the workload identity name.',
    },
    'wi.identities.col_bot': {
        id: 'wi.identities.col_bot',
        defaultMessage: 'Bot account',
        description: 'Column header for the bot account bound to a workload identity.',
    },
    'wi.identities.col_status': {
        id: 'wi.identities.col_status',
        defaultMessage: 'Status',
        description: 'Column header for the status of a workload identity.',
    },
    'wi.identities.col_last_used': {
        id: 'wi.identities.col_last_used',
        defaultMessage: 'Last used',
        description: 'Column header for when a workload identity was last used.',
    },
    'wi.identities.tab_managed': {
        id: 'wi.identities.tab_managed',
        defaultMessage: 'Managed ({count})',
        description: 'Tab label showing managed workload identities; {count} is the number of identities.',
    },
    'wi.identities.tab_unmanaged': {
        id: 'wi.identities.tab_unmanaged',
        defaultMessage: 'Unmanaged ({count})',
        description: 'Tab label showing unmanaged bots and incoming webhooks; {count} is their total.',
    },
    'wi.identities.form_title': {
        id: 'wi.identities.form_title',
        defaultMessage: 'New workload identity',
        description: 'Panel heading on the create workload identity form.',
    },
    'wi.identities.detail_title': {
        id: 'wi.identities.detail_title',
        defaultMessage: 'Workload identity',
        description: 'Fallback page title while loading a workload identity detail view.',
    },
    'wi.identities.manage': {
        id: 'wi.identities.manage',
        defaultMessage: 'Manage',
        description: 'Button label on a workload identity row to open its detail view.',
    },
    'wi.identities.webhook_only': {
        id: 'wi.identities.webhook_only',
        defaultMessage: 'Webhook only',
        description: 'Badge or cell text indicating a workload identity has no bot account and only serves webhooks.',
    },
    'wi.identities.adopted_webhook_name': {
        id: 'wi.identities.adopted_webhook_name',
        defaultMessage: 'Adopted webhook',
        description: 'Fallback name when adopting an unnamed incoming webhook into a new workload identity.',
    },
    'wi.identities.delete_confirm': {
        id: 'wi.identities.delete_confirm',
        defaultMessage: 'Delete workload identity {name}?',
        description: 'Confirmation dialog text before deleting a workload identity; {name} is its name.',
    },
    'wi.identities.resumed': {
        id: 'wi.identities.resumed',
        defaultMessage: 'Identity resumed.',
        description: 'Notice shown after resuming a suspended workload identity.',
    },
    'wi.identities.suspended': {
        id: 'wi.identities.suspended',
        defaultMessage: 'Identity suspended. Active tokens and webhook JWTs have been revoked.',
        description: 'Notice shown after suspending a workload identity.',
    },
    'wi.identities.tokens_ended': {
        id: 'wi.identities.tokens_ended',
        defaultMessage: 'All tokens ended.',
        description: 'Notice shown after revoking all tokens for a workload identity.',
    },
    'wi.identities.bot_enforced': {
        id: 'wi.identities.bot_enforced',
        defaultMessage: 'Workload identity only',
        description: 'Tag indicating the bot account refuses non-workload credentials.',
    },
    'wi.identities.bot_legacy_allowed': {
        id: 'wi.identities.bot_legacy_allowed',
        defaultMessage: 'Legacy bot tokens allowed',
        description: 'Warning tag indicating an adopted bot still permits legacy static access tokens.',
    },
    'wi.identities.governed_by': {
        id: 'wi.identities.governed_by',
        defaultMessage: 'Governed by {name}',
        description: 'Subtitle showing which workload policy governs an identity; {name} is the policy name.',
    },
    'wi.identities.bot_enforcement_notice': {
        id: 'wi.identities.bot_enforcement_notice',
        defaultMessage: 'This bot still accepts non-workload credentials',
        description: 'Warning banner title on an adopted bot whose workload-identity-only enforcement is off.',
    },
    'wi.identities.bot_enforcement_hint': {
        id: 'wi.identities.bot_enforcement_hint',
        defaultMessage: 'Enable enforcement to revoke existing static tokens and require all credentials to come from this workload identity.',
        description: 'Warning banner body explaining what enabling bot workload-identity enforcement does.',
    },
    'wi.identities.bot_enforcement_enabled': {
        id: 'wi.identities.bot_enforcement_enabled',
        defaultMessage: 'Bot now requires workload identity credentials only.',
        description: 'Confirmation notice after enabling workload-identity-only enforcement on a bot.',
    },
    'wi.identities.enable_bot_enforcement': {
        id: 'wi.identities.enable_bot_enforcement',
        defaultMessage: 'Require workload identity only',
        description: 'Button label to turn on workload-identity-only enforcement for an adopted bot.',
    },
    'wi.identities.field_name': {
        id: 'wi.identities.field_name',
        defaultMessage: 'Name',
        description: 'Form label for the workload identity name.',
    },
    'wi.identities.field_description': {
        id: 'wi.identities.field_description',
        defaultMessage: 'Description',
        description: 'Form label for the workload identity description.',
    },
    'wi.identities.field_labels': {
        id: 'wi.identities.field_labels',
        defaultMessage: 'Labels (comma separated)',
        description: 'Form label for comma-separated policy-matching labels on a workload identity.',
    },
    'wi.identities.field_bot_mode': {
        id: 'wi.identities.field_bot_mode',
        defaultMessage: 'Bot account',
        description: 'Segmented control label choosing how a bot account is attached when creating an identity.',
    },
    'wi.identities.field_bot_mode_hint': {
        id: 'wi.identities.field_bot_mode_hint',
        defaultMessage: 'Create a new bot without a static token, adopt an existing unmanaged bot, or create a webhook-only identity.',
        description: 'Helper text explaining the three bot attachment options when creating a workload identity.',
    },
    'wi.identities.bot_mode_new': {
        id: 'wi.identities.bot_mode_new',
        defaultMessage: 'Create a new bot',
        description: 'Segmented option to create a new workload-identity-only bot inline.',
    },
    'wi.identities.bot_mode_existing': {
        id: 'wi.identities.bot_mode_existing',
        defaultMessage: 'Use existing',
        description: 'Segmented option to attach an existing unmanaged bot account.',
    },
    'wi.identities.bot_mode_none': {
        id: 'wi.identities.bot_mode_none',
        defaultMessage: 'No bot (webhook only)',
        description: 'Segmented option to create a webhook-only identity with no bot account.',
    },
    'wi.identities.field_bot_username': {
        id: 'wi.identities.field_bot_username',
        defaultMessage: 'Bot username',
        description: 'Input label for the username of a newly created inline bot.',
    },
    'wi.identities.field_bot_display_name': {
        id: 'wi.identities.field_bot_display_name',
        defaultMessage: 'Bot display name',
        description: 'Input label for the display name of a newly created inline bot.',
    },
    'wi.identities.new_bot_hint': {
        id: 'wi.identities.new_bot_hint',
        defaultMessage: 'Creates a new bot owned by you with no static access token. Only this workload identity can issue credentials for it.',
        description: 'Helper text under the inline bot creation fields.',
    },
    'wi.identities.field_existing_bot': {
        id: 'wi.identities.field_existing_bot',
        defaultMessage: 'Existing bot account',
        description: 'Select label for choosing an existing unmanaged bot account.',
    },
    'wi.identities.webhook_only_hint': {
        id: 'wi.identities.webhook_only_hint',
        defaultMessage: 'No bot account will be attached. You can bind incoming webhooks to this identity.',
        description: 'Helper text shown when creating a webhook-only identity.',
    },
    'wi.identities.suspend': {
        id: 'wi.identities.suspend',
        defaultMessage: 'Suspend',
        description: 'Button label to suspend a workload identity and revoke its credentials.',
    },
    'wi.identities.resume': {
        id: 'wi.identities.resume',
        defaultMessage: 'Resume',
        description: 'Button label to resume a suspended workload identity.',
    },
    'wi.identities.end_tokens': {
        id: 'wi.identities.end_tokens',
        defaultMessage: 'End all tokens',
        description: 'Button label to immediately revoke all active tokens and webhook JWTs for an identity.',
    },
    'wi.methods.add_title': {
        id: 'wi.methods.add_title',
        defaultMessage: 'Add authentication method',
        description: 'Page heading when adding an OIDC or static token authentication method to an identity.',
    },
    'wi.methods.panel_title': {
        id: 'wi.methods.panel_title',
        defaultMessage: 'Authentication methods',
        description: 'Panel heading listing authentication methods on a workload identity.',
    },
    'wi.methods.add': {
        id: 'wi.methods.add',
        defaultMessage: 'Add method',
        description: 'Button label to open the Add Authentication Method form.',
    },
    'wi.methods.empty_title': {
        id: 'wi.methods.empty_title',
        defaultMessage: 'No authentication methods yet',
        description: 'Empty state heading when an identity has no authentication methods.',
    },
    'wi.methods.empty_description': {
        id: 'wi.methods.empty_description',
        defaultMessage: 'Add a federated OIDC method or adopt a static bot token so this workload can authenticate.',
        description: 'Empty state description for the authentication methods panel.',
    },
    'wi.methods.type': {
        id: 'wi.methods.type',
        defaultMessage: 'Method type',
        description: 'Segmented control label choosing between federated OIDC and static token adoption.',
    },
    'wi.methods.type_oidc': {
        id: 'wi.methods.type_oidc',
        defaultMessage: 'Federated (OIDC)',
        description: 'Label for an OIDC federated authentication method.',
    },
    'wi.methods.type_static': {
        id: 'wi.methods.type_static',
        defaultMessage: 'Static token',
        description: 'Label for an adopted static bot access token method.',
    },
    'wi.methods.col_name': {
        id: 'wi.methods.col_name',
        defaultMessage: 'Method',
        description: 'Column header for the authentication method name.',
    },
    'wi.methods.col_type': {
        id: 'wi.methods.col_type',
        defaultMessage: 'Type',
        description: 'Column header for the authentication method type.',
    },
    'wi.methods.col_status': {
        id: 'wi.methods.col_status',
        defaultMessage: 'Status',
        description: 'Column header for the authentication method enabled status.',
    },
    'wi.methods.col_last_used': {
        id: 'wi.methods.col_last_used',
        defaultMessage: 'Last used',
        description: 'Column header for when an authentication method was last used.',
    },
    'wi.methods.pinned_claims': {
        id: 'wi.methods.pinned_claims',
        defaultMessage: 'Pinned: {claims}',
        description: 'Subtext listing claim values pinned on first use; {claims} is a comma-separated key=value list.',
    },
    'wi.methods.pins_reset': {
        id: 'wi.methods.pins_reset',
        defaultMessage: 'Pinned claims reset.',
        description: 'Notice shown after clearing pinned claims on an authentication method.',
    },
    'wi.methods.reset_pins': {
        id: 'wi.methods.reset_pins',
        defaultMessage: 'Reset pins',
        description: 'Button label to clear pinned claims on an authentication method.',
    },
    'wi.methods.no_issuers': {
        id: 'wi.methods.no_issuers',
        defaultMessage: 'Add a trusted issuer first',
        description: 'Warning shown when trying to add a federated method before any trusted issuer is configured.',
    },
    'wi.methods.field_issuer': {
        id: 'wi.methods.field_issuer',
        defaultMessage: 'Trusted issuer',
        description: 'Select label for choosing the trusted OIDC issuer for a federated method.',
    },
    'wi.methods.field_name': {
        id: 'wi.methods.field_name',
        defaultMessage: 'Method name',
        description: 'Input label for naming an authentication method.',
    },
    'wi.methods.field_audience': {
        id: 'wi.methods.field_audience',
        defaultMessage: 'Audience',
        description: 'Input label for overriding the expected JWT audience claim.',
    },
    'wi.methods.preview_rules': {
        id: 'wi.methods.preview_rules',
        defaultMessage: 'Trust rules',
        description: 'Preview label showing generated claim-matching rules for a template.',
    },
    'wi.methods.preview_snippet': {
        id: 'wi.methods.preview_snippet',
        defaultMessage: 'Caller setup',
        description: 'Preview label showing the example caller snippet for a template.',
    },
    'wi.methods.test_token': {
        id: 'wi.methods.test_token',
        defaultMessage: 'Test with a token',
        description: 'Field label for pasting a sample JWT to test against the issuer and trust rules.',
    },
    'wi.methods.test_token_hint': {
        id: 'wi.methods.test_token_hint',
        defaultMessage: 'Paste a sample JWT to test signature and claim rules without storing it.',
        description: 'Helper text for the sample JWT diagnostic field.',
    },
    'wi.methods.test_token_button': {
        id: 'wi.methods.test_token_button',
        defaultMessage: 'Test token',
        description: 'Button label to run diagnostic verification on a pasted sample JWT.',
    },
    'wi.methods.test_matched': {
        id: 'wi.methods.test_matched',
        defaultMessage: 'Token matched all rules.',
        description: 'Success notice when a sample JWT satisfies the issuer and trust rules.',
    },
    'wi.methods.test_failed': {
        id: 'wi.methods.test_failed',
        defaultMessage: 'Token did not match.',
        description: 'Failure notice when a sample JWT fails verification or claim checks.',
    },
    'wi.methods.field_static_token': {
        id: 'wi.methods.field_static_token',
        defaultMessage: 'Bot access token',
        description: 'Select label for choosing an existing bot access token to adopt by reference.',
    },
    'wi.unmanaged.bots_title': {
        id: 'wi.unmanaged.bots_title',
        defaultMessage: 'Unmanaged bots',
        description: 'Panel heading for bot accounts not yet managed by a workload identity.',
    },
    'wi.unmanaged.bots_empty': {
        id: 'wi.unmanaged.bots_empty',
        defaultMessage: 'All bots are managed by a workload identity.',
        description: 'Empty text when no unmanaged bots remain.',
    },
    'wi.unmanaged.col_bot': {
        id: 'wi.unmanaged.col_bot',
        defaultMessage: 'Bot',
        description: 'Column header for an unmanaged bot account.',
    },
    'wi.unmanaged.col_tokens': {
        id: 'wi.unmanaged.col_tokens',
        defaultMessage: 'Active tokens',
        description: 'Column header for the count of active static access tokens on an unmanaged bot.',
    },
    'wi.unmanaged.token_count': {
        id: 'wi.unmanaged.token_count',
        defaultMessage: '{count} tokens',
        description: 'Cell text showing active static token count on an unmanaged bot; {count} is an integer.',
    },
    'wi.unmanaged.adopt': {
        id: 'wi.unmanaged.adopt',
        defaultMessage: 'Adopt',
        description: 'Button label to adopt an unmanaged bot or incoming webhook into a workload identity.',
    },
    'wi.unmanaged.webhooks_title': {
        id: 'wi.unmanaged.webhooks_title',
        defaultMessage: 'Unmanaged incoming webhooks',
        description: 'Panel heading for incoming webhooks not yet bound to a workload identity.',
    },
    'wi.unmanaged.webhooks_empty': {
        id: 'wi.unmanaged.webhooks_empty',
        defaultMessage: 'All incoming webhooks are bound to a workload identity.',
        description: 'Empty text when no unmanaged incoming webhooks remain.',
    },
    'wi.unmanaged.col_webhook': {
        id: 'wi.unmanaged.col_webhook',
        defaultMessage: 'Webhook',
        description: 'Column header for an unmanaged incoming webhook display name.',
    },
    'wi.unmanaged.col_channel': {
        id: 'wi.unmanaged.col_channel',
        defaultMessage: 'Channel',
        description: 'Column header for the target channel of an unmanaged incoming webhook.',
    },
    'wi.unmanaged.unnamed_webhook': {
        id: 'wi.unmanaged.unnamed_webhook',
        defaultMessage: 'Incoming webhook',
        description: 'Fallback title for an unmanaged incoming webhook with no display name.',
    },
    'wi.targets.panel_title': {
        id: 'wi.targets.panel_title',
        defaultMessage: 'Targets',
        description: 'Panel heading for incoming webhooks and targets bound to a workload identity.',
    },
    'wi.targets.panel_subtitle': {
        id: 'wi.targets.panel_subtitle',
        defaultMessage: 'Incoming webhooks bound to this identity. Callers authenticate with a bearer token against the Caller URL.',
        description: 'Panel subtitle explaining how bound incoming webhooks work.',
    },
    'wi.targets.col_target': {
        id: 'wi.targets.col_target',
        defaultMessage: 'Target',
        description: 'Column header for a bound target name.',
    },
    'wi.targets.col_caller_url': {
        id: 'wi.targets.col_caller_url',
        defaultMessage: 'Caller URL',
        description: 'Column header for the workload-authenticated Caller URL of a bound webhook.',
    },
    'wi.targets.col_legacy': {
        id: 'wi.targets.col_legacy',
        defaultMessage: 'Legacy URL',
        description: 'Column header indicating whether a bound webhook legacy /hooks/ URL is still active.',
    },
    'wi.targets.legacy_url_active': {
        id: 'wi.targets.legacy_url_active',
        defaultMessage: 'Legacy URL still active',
        description: 'Warning tag shown on an adopted webhook whose legacy /hooks/ URL still works until rotated.',
    },
    'wi.targets.legacy_url_disabled': {
        id: 'wi.targets.legacy_url_disabled',
        defaultMessage: 'Legacy URL disabled',
        description: 'Success tag shown on a webhook that only accepts federated Caller URL authentication.',
    },
    'wi.targets.rotate': {
        id: 'wi.targets.rotate',
        defaultMessage: 'Rotate',
        description: 'Button label to rotate a bound incoming webhook and disable its legacy URL.',
    },
    'wi.targets.rotated': {
        id: 'wi.targets.rotated',
        defaultMessage: 'Webhook rotated. The legacy URL has been disabled while the Caller URL remains unchanged.',
        description: 'Confirmation notice after rotating a bound incoming webhook.',
    },
    'wi.targets.add_webhook': {
        id: 'wi.targets.add_webhook',
        defaultMessage: 'Bind an incoming webhook',
        description: 'Section label for creating or adopting an incoming webhook on a workload identity.',
    },
    'wi.targets.mode_create': {
        id: 'wi.targets.mode_create',
        defaultMessage: 'Create new webhook',
        description: 'Segmented option to create a new workload-identity-only incoming webhook inline.',
    },
    'wi.targets.mode_adopt': {
        id: 'wi.targets.mode_adopt',
        defaultMessage: 'Adopt existing',
        description: 'Segmented option to adopt an existing unmanaged incoming webhook.',
    },
    'wi.targets.field_channel': {
        id: 'wi.targets.field_channel',
        defaultMessage: 'Channel',
        description: 'Select label for choosing the destination channel of a new inline webhook.',
    },
    'wi.targets.field_name': {
        id: 'wi.targets.field_name',
        defaultMessage: 'Webhook name',
        description: 'Input label for the display name of a new inline webhook.',
    },
    'wi.targets.create_button': {
        id: 'wi.targets.create_button',
        defaultMessage: 'Create webhook',
        description: 'Submit button to create and bind a new inline incoming webhook.',
    },
    'wi.targets.created': {
        id: 'wi.targets.created',
        defaultMessage: 'Webhook created and bound. Use the Caller URL with a bearer token.',
        description: 'Confirmation notice after creating a new inline incoming webhook.',
    },
    'wi.targets.channel_required': {
        id: 'wi.targets.channel_required',
        defaultMessage: 'Select a channel first.',
        description: 'Validation error when submitting inline webhook creation without a channel.',
    },
    'wi.targets.field_existing_webhook': {
        id: 'wi.targets.field_existing_webhook',
        defaultMessage: 'Unmanaged incoming webhook',
        description: 'Select label for choosing an unmanaged incoming webhook to adopt.',
    },
    'wi.targets.no_unmanaged_webhooks': {
        id: 'wi.targets.no_unmanaged_webhooks',
        defaultMessage: 'No unmanaged incoming webhooks are available to adopt.',
        description: 'Empty hint when no unmanaged incoming webhooks exist to adopt.',
    },
    'wi.targets.adopt_button': {
        id: 'wi.targets.adopt_button',
        defaultMessage: 'Adopt webhook',
        description: 'Submit button to adopt an existing unmanaged incoming webhook.',
    },
    'wi.targets.adopted': {
        id: 'wi.targets.adopted',
        defaultMessage: 'Webhook adopted. Its legacy URL remains active until you rotate it.',
        description: 'Confirmation notice after adopting an unmanaged incoming webhook.',
    },
    'wi.targets.webhook_required': {
        id: 'wi.targets.webhook_required',
        defaultMessage: 'Select a webhook to adopt.',
        description: 'Validation error when submitting webhook adoption without selecting a webhook.',
    },
    'wi.owners.panel_title': {
        id: 'wi.owners.panel_title',
        defaultMessage: 'Owners',
        description: 'Panel heading for the list of human owners accountable for a workload identity.',
    },
    'wi.owners.col_owner': {
        id: 'wi.owners.col_owner',
        defaultMessage: 'Owner',
        description: 'Column header for the owner username or user ID.',
    },
    'wi.owners.col_status': {
        id: 'wi.owners.col_status',
        defaultMessage: 'Status',
        description: 'Column header for whether an owner account is active or deactivated.',
    },
    'wi.owners.add_label': {
        id: 'wi.owners.add_label',
        defaultMessage: 'Add owner (username)',
        description: 'Input label for adding an owner to a workload identity by username.',
    },
    'wi.owners.add_placeholder': {
        id: 'wi.owners.add_placeholder',
        defaultMessage: 'Username',
        description: 'Placeholder text for the add-owner username input.',
    },
    'wi.owners.add_button': {
        id: 'wi.owners.add_button',
        defaultMessage: 'Add owner',
        description: 'Button label to add an owner to a workload identity.',
    },
    'wi.activity.intro': {
        id: 'wi.activity.intro',
        defaultMessage: 'Every exchange and webhook presentation, allowed or refused, appears here. Refusals show the reason; report-only policies show what they would have refused.',
        description: 'Introductory description at the top of the Workload Activity Log page in System Console.',
    },
    'wi.activity.all': {
        id: 'wi.activity.all',
        defaultMessage: 'All',
        description: 'Dropdown option representing no filter on the Workload Activity Log.',
    },
    'wi.activity.filter_identity': {
        id: 'wi.activity.filter_identity',
        defaultMessage: 'Identity',
        description: 'Filter label to narrow the Workload Activity Log to a single identity.',
    },
    'wi.activity.filter_result': {
        id: 'wi.activity.filter_result',
        defaultMessage: 'Result',
        description: 'Filter label to narrow the Workload Activity Log to allowed or refused events.',
    },
    'wi.activity.result_allowed': {
        id: 'wi.activity.result_allowed',
        defaultMessage: 'Allowed',
        description: 'Filter option and status tag for an allowed workload request.',
    },
    'wi.activity.result_refused': {
        id: 'wi.activity.result_refused',
        defaultMessage: 'Refused',
        description: 'Filter option and status tag for a refused workload request.',
    },
    'wi.activity.report_only_filter': {
        id: 'wi.activity.report_only_filter',
        defaultMessage: 'Report-only only',
        description: 'Switch label to show only events where a report-only policy would have refused the request.',
    },
    'wi.activity.panel_title': {
        id: 'wi.activity.panel_title',
        defaultMessage: 'Recent activity',
        description: 'Panel heading for the Workload Activity Log table.',
    },
    'wi.activity.empty_title': {
        id: 'wi.activity.empty_title',
        defaultMessage: 'No activity yet',
        description: 'Empty state heading when no workload activity log entries match the current filters.',
    },
    'wi.activity.empty_description': {
        id: 'wi.activity.empty_description',
        defaultMessage: 'Activity appears once a workload exchanges a token or calls a target.',
        description: 'Empty state description on the Workload Activity Log.',
    },
    'wi.activity.col_time': {
        id: 'wi.activity.col_time',
        defaultMessage: 'Time',
        description: 'Column header for the timestamp of an activity log event.',
    },
    'wi.activity.col_identity': {
        id: 'wi.activity.col_identity',
        defaultMessage: 'Identity',
        description: 'Column header for the workload identity involved in an activity log event.',
    },
    'wi.activity.col_request': {
        id: 'wi.activity.col_request',
        defaultMessage: 'Request',
        description: 'Column header for the truncated subject and target of an activity log event.',
    },
    'wi.activity.col_result': {
        id: 'wi.activity.col_result',
        defaultMessage: 'Result',
        description: 'Column header for whether an activity log request was allowed or refused.',
    },
    'wi.activity.col_detail': {
        id: 'wi.activity.col_detail',
        defaultMessage: 'Detail',
        description: 'Column header for the refusal or report-only reason and governing policy.',
    },
    'wi.activity.would_refuse': {
        id: 'wi.activity.would_refuse',
        defaultMessage: 'Would refuse',
        description: 'Warning tag on an activity log row indicating a report-only policy would have refused the request.',
    },
    'wi.activity.policy': {
        id: 'wi.activity.policy',
        defaultMessage: 'Policy: {name}',
        description: 'Subtext on an activity log row naming the governing policy; {name} is the policy name.',
    },
    'wi.activity.previous': {
        id: 'wi.activity.previous',
        defaultMessage: 'Previous',
        description: 'Pagination button to view the previous page of the Workload Activity Log.',
    },
    'wi.activity.next': {
        id: 'wi.activity.next',
        defaultMessage: 'Next',
        description: 'Pagination button to view the next page of the Workload Activity Log.',
    },
    'wi.policies.intro': {
        id: 'wi.policies.intro',
        defaultMessage: 'Policies are checked in order. The first one that applies to an identity decides its requests. Default is always last and cannot be deleted.',
        description: 'Introductory description at the top of the Workload Policies page in System Console.',
    },
    'wi.policies.add': {
        id: 'wi.policies.add',
        defaultMessage: 'Add policy',
        description: 'Button label and page heading to create a new workload policy.',
    },
    'wi.policies.edit_title': {
        id: 'wi.policies.edit_title',
        defaultMessage: 'Edit workload policy',
        description: 'Page heading when editing an existing workload policy.',
    },
    'wi.policies.panel_title': {
        id: 'wi.policies.panel_title',
        defaultMessage: 'Workload policies',
        description: 'Panel heading for the ordered list of workload policies.',
    },
    'wi.policies.panel_subtitle': {
        id: 'wi.policies.panel_subtitle',
        defaultMessage: 'Report-only policies refuse nothing. They record what they would have refused.',
        description: 'Panel subtitle clarifying report-only policy behavior.',
    },
    'wi.policies.empty_title': {
        id: 'wi.policies.empty_title',
        defaultMessage: 'No policies yet',
        description: 'Empty state heading when no workload policies are returned.',
    },
    'wi.policies.empty_description': {
        id: 'wi.policies.empty_description',
        defaultMessage: 'Add a policy to limit which methods, issuers and targets identities may use.',
        description: 'Empty state description on the Workload Policies page.',
    },
    'wi.policies.col_order': {
        id: 'wi.policies.col_order',
        defaultMessage: 'Order',
        description: 'Column header for policy evaluation priority order.',
    },
    'wi.policies.col_name': {
        id: 'wi.policies.col_name',
        defaultMessage: 'Policy',
        description: 'Column header for the workload policy name.',
    },
    'wi.policies.col_mode': {
        id: 'wi.policies.col_mode',
        defaultMessage: 'Mode',
        description: 'Column header for the workload policy mode (Enforce, Report only, or Off).',
    },
    'wi.policies.col_applies': {
        id: 'wi.policies.col_applies',
        defaultMessage: 'Applies to',
        description: 'Column header for which identities a workload policy matches.',
    },
    'wi.policies.col_would_refuse': {
        id: 'wi.policies.col_would_refuse',
        defaultMessage: 'Would refuse',
        description: 'Column header showing 7-day report-only refusal counts for a policy.',
    },
    'wi.policies.last': {
        id: 'wi.policies.last',
        defaultMessage: 'Last',
        description: 'Order cell label for the built-in Default policy that always runs last.',
    },
    'wi.policies.built_in': {
        id: 'wi.policies.built_in',
        defaultMessage: 'Built in',
        description: 'Subtext marking the built-in Default workload policy.',
    },
    'wi.policies.applies_all': {
        id: 'wi.policies.applies_all',
        defaultMessage: 'All identities',
        description: 'Summary text when a policy applies to every workload identity.',
    },
    'wi.policies.applies_labels': {
        id: 'wi.policies.applies_labels',
        defaultMessage: 'Label: {values}',
        description: 'Summary text when a policy applies by labels; {values} is a comma-separated label list.',
    },
    'wi.policies.applies_groups': {
        id: 'wi.policies.applies_groups',
        defaultMessage: 'Owner group: {values}',
        description: 'Summary text when a policy applies by owner groups; {values} is a comma-separated group list.',
    },
    'wi.policies.would_refuse_count': {
        id: 'wi.policies.would_refuse_count',
        defaultMessage: '{count} requests in 7 days',
        description: 'Cell text showing how many requests a report-only policy would have refused in the last 7 days; {count} is an integer.',
    },
    'wi.policies.delete_confirm': {
        id: 'wi.policies.delete_confirm',
        defaultMessage: 'Delete the workload policy {name}?',
        description: 'Confirmation dialog text before deleting a workload policy; {name} is the policy name.',
    },
    'wi.policies.mode_enforce': {
        id: 'wi.policies.mode_enforce',
        defaultMessage: 'Enforce',
        description: 'Policy mode option and tag meaning violations are actively refused.',
    },
    'wi.policies.mode_report_only': {
        id: 'wi.policies.mode_report_only',
        defaultMessage: 'Report only',
        description: 'Policy mode option and tag meaning violations are logged without refusing requests.',
    },
    'wi.policies.mode_off': {
        id: 'wi.policies.mode_off',
        defaultMessage: 'Off',
        description: 'Policy mode option and tag meaning the policy is skipped.',
    },
    'wi.policies.mode_hint_enforce': {
        id: 'wi.policies.mode_hint_enforce',
        defaultMessage: 'Requests this policy refuses are refused.',
        description: 'Helper text explaining Enforce mode on the policy editor.',
    },
    'wi.policies.mode_hint_report_only': {
        id: 'wi.policies.mode_hint_report_only',
        defaultMessage: 'Refuses nothing. Requests it would refuse are recorded in the Activity Log.',
        description: 'Helper text explaining Report only mode on the policy editor.',
    },
    'wi.policies.mode_hint_off': {
        id: 'wi.policies.mode_hint_off',
        defaultMessage: 'Skipped. The next policy that applies decides.',
        description: 'Helper text explaining Off mode on the policy editor.',
    },
    'wi.policies.default_notice': {
        id: 'wi.policies.default_notice',
        defaultMessage: 'This is the built-in Default policy. It always applies last, so its scope and position cannot change and it cannot be deleted.',
        description: 'Info banner shown when editing the built-in Default workload policy.',
    },
    'wi.policies.details_title': {
        id: 'wi.policies.details_title',
        defaultMessage: 'Policy details',
        description: 'Panel heading for name and mode settings in the workload policy editor.',
    },
    'wi.policies.field_name': {
        id: 'wi.policies.field_name',
        defaultMessage: 'Name',
        description: 'Input label for the workload policy name.',
    },
    'wi.policies.field_mode': {
        id: 'wi.policies.field_mode',
        defaultMessage: 'Mode',
        description: 'Segmented control label for selecting Enforce, Report only, or Off mode.',
    },
    'wi.policies.applies_title': {
        id: 'wi.policies.applies_title',
        defaultMessage: 'Which identities this policy applies to',
        description: 'Panel heading for scope matching rules in the workload policy editor.',
    },
    'wi.policies.applies_subtitle': {
        id: 'wi.policies.applies_subtitle',
        defaultMessage: 'Select identities by label, or by the group their owners belong to.',
        description: 'Panel subtitle for policy scope settings.',
    },
    'wi.policies.applies_field': {
        id: 'wi.policies.applies_field',
        defaultMessage: 'Applies to',
        description: 'Select label choosing whether the policy applies to all identities, labels, or owner groups.',
    },
    'wi.policies.scope_all': {
        id: 'wi.policies.scope_all',
        defaultMessage: 'All identities',
        description: 'Scope option matching every workload identity.',
    },
    'wi.policies.scope_labels': {
        id: 'wi.policies.scope_labels',
        defaultMessage: 'Identities with a label',
        description: 'Scope option matching identities by label.',
    },
    'wi.policies.scope_groups': {
        id: 'wi.policies.scope_groups',
        defaultMessage: 'Identities whose owners are in a group',
        description: 'Scope option matching identities by owner group.',
    },
    'wi.policies.field_labels': {
        id: 'wi.policies.field_labels',
        defaultMessage: 'Labels (comma separated)',
        description: 'Input label for comma-separated labels matched by a policy.',
    },
    'wi.policies.field_groups': {
        id: 'wi.policies.field_groups',
        defaultMessage: 'Group names (comma separated)',
        description: 'Input label for comma-separated owner group names matched by a policy.',
    },
    'wi.policies.test_button': {
        id: 'wi.policies.test_button',
        defaultMessage: 'Test with identities',
        description: 'Button label to dry-run a draft policy against existing workload identities.',
    },
    'wi.policies.test_col_identity': {
        id: 'wi.policies.test_col_identity',
        defaultMessage: 'Identity',
        description: 'Column header for the identity name in policy dry-run results.',
    },
    'wi.policies.test_col_status': {
        id: 'wi.policies.test_col_status',
        defaultMessage: 'Status',
        description: 'Column header for the identity status in policy dry-run results.',
    },
    'wi.policies.test_col_policy': {
        id: 'wi.policies.test_col_policy',
        defaultMessage: 'Deciding policy',
        description: 'Column header for which policy would govern each identity in dry-run results.',
    },
    'wi.policies.test_this_policy': {
        id: 'wi.policies.test_this_policy',
        defaultMessage: 'This policy',
        description: 'Tag marking rows where the draft policy being edited is the deciding policy.',
    },
    'wi.policies.test_none': {
        id: 'wi.policies.test_none',
        defaultMessage: 'No identities to test.',
        description: 'Empty row text when running policy dry-run with no identities.',
    },
    'wi.policies.methods_title': {
        id: 'wi.policies.methods_title',
        defaultMessage: 'Allowed methods and issuers',
        description: 'Panel heading for allowed authentication methods and trusted issuers on a policy.',
    },
    'wi.policies.methods_subtitle': {
        id: 'wi.policies.methods_subtitle',
        defaultMessage: 'A request that uses any other method or issuer is refused.',
        description: 'Panel subtitle for allowed methods and issuers.',
    },
    'wi.policies.method_oidc': {
        id: 'wi.policies.method_oidc',
        defaultMessage: 'OIDC federation',
        description: 'Checkbox label allowing OIDC federated authentication in a policy.',
    },
    'wi.policies.method_static': {
        id: 'wi.policies.method_static',
        defaultMessage: 'Static token',
        description: 'Checkbox label allowing adopted static bot tokens in a policy.',
    },
    'wi.policies.field_issuers': {
        id: 'wi.policies.field_issuers',
        defaultMessage: 'Allowed issuers',
        description: 'Field label for selecting allowed trusted issuers in a policy.',
    },
    'wi.policies.issuers_hint': {
        id: 'wi.policies.issuers_hint',
        defaultMessage: 'If none is ticked, any trusted issuer is allowed.',
        description: 'Helper text explaining that an empty allowed-issuers list permits any trusted issuer.',
    },
    'wi.policies.issuers_none': {
        id: 'wi.policies.issuers_none',
        defaultMessage: 'No trusted issuers yet.',
        description: 'Empty hint when no trusted issuers exist to select in a policy.',
    },
    'wi.policies.targets_title': {
        id: 'wi.policies.targets_title',
        defaultMessage: 'Targets',
        description: 'Panel heading for allowed target kinds on a workload policy.',
    },
    'wi.policies.targets_subtitle': {
        id: 'wi.policies.targets_subtitle',
        defaultMessage: 'What identities under this policy may reach.',
        description: 'Panel subtitle for allowed targets on a workload policy.',
    },
    'wi.policies.target_incoming_webhook': {
        id: 'wi.policies.target_incoming_webhook',
        defaultMessage: 'Incoming webhooks',
        description: 'Checkbox label allowing incoming webhook targets in a policy.',
    },
    'wi.policies.target_plugin_trigger': {
        id: 'wi.policies.target_plugin_trigger',
        defaultMessage: 'Weave flows',
        description: 'Checkbox label allowing Weave flow trigger targets in a policy.',
    },
    'wi.policies.target_bot_login': {
        id: 'wi.policies.target_bot_login',
        defaultMessage: 'Bot login',
        description: 'Checkbox label allowing bot token exchange in a policy.',
    },
    'wi.policies.conditions_title': {
        id: 'wi.policies.conditions_title',
        defaultMessage: 'Extra conditions',
        description: 'Panel heading for optional network CIDR restrictions on a policy.',
    },
    'wi.policies.conditions_subtitle': {
        id: 'wi.policies.conditions_subtitle',
        defaultMessage: 'Optional. A condition can only refuse a request. It never grants access.',
        description: 'Panel subtitle explaining CIDR conditions.',
    },
    'wi.policies.field_cidrs': {
        id: 'wi.policies.field_cidrs',
        defaultMessage: 'Network address is in (comma separated ranges)',
        description: 'Input label for comma-separated CIDR ranges allowed by a policy.',
    },
    'wi.policies.conditions_hint': {
        id: 'wi.policies.conditions_hint',
        defaultMessage: 'Leave empty to allow any network address.',
        description: 'Helper text under the allowed CIDR ranges input.',
    },
    'wi.policies.static_title': {
        id: 'wi.policies.static_title',
        defaultMessage: 'Static credentials',
        description: 'Panel heading for static token age and expiry rules on a policy.',
    },
    'wi.policies.static_subtitle': {
        id: 'wi.policies.static_subtitle',
        defaultMessage: 'For static tokens and webhook URLs.',
        description: 'Panel subtitle for static credential rules.',
    },
    'wi.policies.field_max_age': {
        id: 'wi.policies.field_max_age',
        defaultMessage: 'Maximum age in days (0 for no limit)',
        description: 'Numeric input label for maximum age of adopted static tokens.',
    },
    'wi.policies.field_expiry_required': {
        id: 'wi.policies.field_expiry_required',
        defaultMessage: 'Require an expiry',
        description: 'Switch label requiring adopted static tokens to have an expiration date.',
    },
    'wi.policies.tokens_title': {
        id: 'wi.policies.tokens_title',
        defaultMessage: 'Tokens',
        description: 'Panel heading for short-lived exchanged token and webhook token rules.',
    },
    'wi.policies.tokens_subtitle': {
        id: 'wi.policies.tokens_subtitle',
        defaultMessage: 'The short-lived bot credential a workload gets from a token exchange.',
        description: 'Panel subtitle for exchanged token settings.',
    },
    'wi.policies.field_default_lifetime': {
        id: 'wi.policies.field_default_lifetime',
        defaultMessage: 'Default token lifetime',
        description: 'Select label for default TTL of exchanged bot tokens.',
    },
    'wi.policies.field_max_lifetime': {
        id: 'wi.policies.field_max_lifetime',
        defaultMessage: 'Maximum token lifetime',
        description: 'Select label for maximum allowed TTL of exchanged bot tokens.',
    },
    'wi.policies.field_concurrent': {
        id: 'wi.policies.field_concurrent',
        defaultMessage: 'Concurrent tokens per identity (0 for no limit)',
        description: 'Numeric input label for concurrent active exchanged tokens per identity.',
    },
    'wi.policies.field_exchange_required': {
        id: 'wi.policies.field_exchange_required',
        defaultMessage: 'Require an exchange for webhooks and flows',
        description: 'Switch label disallowing direct JWT presentation to webhooks in favor of token exchange.',
    },
    'wi.policies.field_single_use_webhook': {
        id: 'wi.policies.field_single_use_webhook',
        defaultMessage: 'Require single-use tokens for direct webhook calls',
        description: 'Switch label enabling single-use jti replay rejection on direct incoming webhook JWT presentations.',
    },
    'wi.policies.owners_title': {
        id: 'wi.policies.owners_title',
        defaultMessage: 'Owners',
        description: 'Panel heading for owner liveness rules on a workload policy.',
    },
    'wi.policies.owners_subtitle': {
        id: 'wi.policies.owners_subtitle',
        defaultMessage: 'When owners fall below the minimum the identity is degraded, then suspended after the grace period.',
        description: 'Panel subtitle explaining minimum owners and grace period.',
    },
    'wi.policies.field_min_owners': {
        id: 'wi.policies.field_min_owners',
        defaultMessage: 'Minimum active owners',
        description: 'Numeric input label for the minimum number of active human owners required.',
    },
    'wi.policies.field_grace': {
        id: 'wi.policies.field_grace',
        defaultMessage: 'Grace period in days',
        description: 'Numeric input label for how many days a degraded identity runs before automatic suspension.',
    },
    'wi.policies.lifetime_60': {
        id: 'wi.policies.lifetime_60',
        defaultMessage: '1 minute',
        description: 'Token lifetime option of 60 seconds.',
    },
    'wi.policies.lifetime_120': {
        id: 'wi.policies.lifetime_120',
        defaultMessage: '2 minutes',
        description: 'Token lifetime option of 120 seconds.',
    },
    'wi.policies.lifetime_300': {
        id: 'wi.policies.lifetime_300',
        defaultMessage: '5 minutes',
        description: 'Token lifetime option of 300 seconds.',
    },
    'wi.policies.lifetime_900': {
        id: 'wi.policies.lifetime_900',
        defaultMessage: '15 minutes',
        description: 'Token lifetime option of 900 seconds.',
    },
    'wi.policies.lifetime_1800': {
        id: 'wi.policies.lifetime_1800',
        defaultMessage: '30 minutes',
        description: 'Token lifetime option of 1800 seconds.',
    },
    'wi.policies.lifetime_3600': {
        id: 'wi.policies.lifetime_3600',
        defaultMessage: '1 hour',
        description: 'Token lifetime option of 3600 seconds.',
    },
});

export type WIMessageKey = keyof typeof WI_MESSAGES;
