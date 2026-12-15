// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useState} from 'react';

import {Button} from '@mattermost/compass-ui/components/button';
import {Checkbox} from '@mattermost/compass-ui/components/checkbox';
import {Select} from '@mattermost/compass-ui/components/select';
import {Switch} from '@mattermost/compass-ui/components/switch';
import {Tag} from '@mattermost/compass-ui/components/tag';
import {TextInput} from '@mattermost/compass-ui/components/text-input';

import {del, get, post, put} from './api';
import {Field, Notice, Page, Panel, SegmentedControl, StatusTag, Table} from './common';
import type {WIMessageKey} from './messages';
import type {Issuer, Policy, PolicyMethodType, PolicyMode, PolicyTargetKind, PolicyTestRow} from './types';
import {ErrorText, Stack, useLoader, useT} from './util';

type Scope = 'all' | 'labels' | 'owner_groups';

const LIFETIMES = [60, 120, 300, 900, 1800, 3600];
const TARGETS: PolicyTargetKind[] = ['incoming_webhook', 'plugin_trigger', 'bot_login'];

const emptyPolicy = (): Policy => ({
    id: '',
    name: '',
    description: '',
    position: 0,
    mode: 'report_only',
    built_in: false,
    applies_to: {all: false, labels: [], owner_groups: []},
    allowed_method_types: ['oidc_federation', 'static_token'],
    allowed_issuer_ids: [],
    allowed_cidrs: [],
    static_rules: {max_age_days: 0, expiry_required: false},
    token_rules: {
        default_lifetime_secs: 900,
        max_lifetime_secs: 3600,
        max_concurrent_tokens: 0,
        exchange_required: false,
        require_single_use_webhook_tokens: false,
    },
    owner_rules: {min_owners: 1, grace_period_days: 14},
    allowed_target_kinds: [...TARGETS],
});

function scopeOf(p: Policy): Scope {
    if (p.applies_to.all) {
        return 'all';
    }
    return p.applies_to.owner_groups?.length ? 'owner_groups' : 'labels';
}

function scopeValues(p: Policy): string {
    const values = scopeOf(p) === 'owner_groups' ? p.applies_to.owner_groups : p.applies_to.labels;
    return (values || []).join(', ');
}

function toList(text: string): string[] {
    return text.split(',').map((s) => s.trim()).filter(Boolean);
}

export const PolicyEditor: React.FC<{policy?: Policy; onBack: () => void; onDone: () => void}> = ({policy, onBack, onDone}) => {
    const t = useT();
    const [form, setForm] = useState<Policy>(policy ? {...policy} : emptyPolicy());
    const [scope, setScope] = useState<Scope>(policy ? scopeOf(policy) : 'labels');
    const [scopeText, setScopeText] = useState(policy ? scopeValues(policy) : '');
    const [testRows, setTestRows] = useState<PolicyTestRow[] | null>(null);
    const [cidrText, setCidrText] = useState((policy?.allowed_cidrs || []).join(', '));
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const issuers = useLoader(() => get<Issuer[]>('/issuers'), []);

    const set = (patch: Partial<Policy>) => setForm((f) => ({...f, ...patch}));
    const setTokens = (patch: Partial<Policy['token_rules']>) => set({token_rules: {...form.token_rules, ...patch}});
    const setStatic = (patch: Partial<Policy['static_rules']>) => set({static_rules: {...form.static_rules, ...patch}});
    const setOwners = (patch: Partial<Policy['owner_rules']>) => set({owner_rules: {...form.owner_rules, ...patch}});

    const toggle = <T extends string>(list: T[] | undefined, value: T, on: boolean): T[] => {
        const current = list || [];
        if (on) {
            return current.includes(value) ? current : [...current, value];
        }
        return current.filter((v) => v !== value);
    };

    const payload = (): Policy => ({
        ...form,
        applies_to: {
            all: scope === 'all',
            labels: scope === 'labels' ? toList(scopeText) : [],
            owner_groups: scope === 'owner_groups' ? toList(scopeText) : [],
        },
        allowed_cidrs: toList(cidrText),
    });

    const save = async () => {
        setSaving(true);
        setError('');
        try {
            if (policy) {
                await put(`/policies/${policy.id}`, payload());
            } else {
                await post('/policies', payload());
            }
            onDone();
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setSaving(false);
        }
    };

    const remove = async () => {
        // eslint-disable-next-line no-alert
        if (!policy || !window.confirm(t('wi.policies.delete_confirm', {name: policy.name}))) {
            return;
        }
        try {
            await del(`/policies/${policy.id}`);
            onDone();
        } catch (err) {
            setError((err as Error).message);
        }
    };

    const testWithIdentities = async () => {
        setError('');
        try {
            setTestRows(await post<PolicyTestRow[]>('/policies/test', {policy: payload(), identity_ids: [], target_kind: 'bot_login'}));
        } catch (err) {
            setError((err as Error).message);
        }
    };

    const locked = form.built_in;

    return (
        <Page
            title={policy ? t('wi.policies.edit_title') : t('wi.policies.add')}
            onBack={onBack}
        >
            <Stack>
                {locked && (
                    <Notice
                        type='info'
                        title={t('wi.policies.default_notice')}
                    />
                )}

                <Panel title={t('wi.policies.details_title')}>
                    <Stack>
                        <TextInput
                            label={t('wi.policies.field_name')}
                            value={form.name}
                            disabled={locked}
                            onChange={(e) => set({name: e.target.value})}
                            data-testid='wi-policy-name'
                        />
                        <Field
                            label={t('wi.policies.field_mode')}
                            hint={t(`wi.policies.mode_hint_${form.mode}` as WIMessageKey)}
                        >
                            <SegmentedControl
                                role='radiogroup'
                                aria-label={t('wi.policies.field_mode')}
                                options={[
                                    {key: 'enforce', label: t('wi.policies.mode_enforce')},
                                    {key: 'report_only', label: t('wi.policies.mode_report_only')},
                                    {key: 'off', label: t('wi.policies.mode_off')},
                                ]}
                                value={form.mode}
                                onChange={(key) => set({mode: key as PolicyMode})}
                            />
                        </Field>
                    </Stack>
                </Panel>

                <Panel
                    title={t('wi.policies.applies_title')}
                    subtitle={t('wi.policies.applies_subtitle')}
                >
                    <Stack>
                        <Select
                            label={t('wi.policies.applies_field')}
                            value={scope}
                            disabled={locked}
                            options={[
                                {value: 'all', label: t('wi.policies.scope_all')},
                                {value: 'labels', label: t('wi.policies.scope_labels')},
                                {value: 'owner_groups', label: t('wi.policies.scope_groups')},
                            ]}
                            onChange={(value) => setScope(value as Scope)}
                        />
                        {scope !== 'all' && (
                            <TextInput
                                label={scope === 'labels' ? t('wi.policies.field_labels') : t('wi.policies.field_groups')}
                                value={scopeText}
                                disabled={locked}
                                onChange={(e) => setScopeText(e.target.value)}
                                data-testid='wi-policy-scope'
                            />
                        )}
                        <div>
                            <Button
                                emphasis='secondary'
                                size='small'
                                onClick={testWithIdentities}
                                data-testid='wi-policy-test'
                            >
                                {t('wi.policies.test_button')}
                            </Button>
                        </div>
                        {testRows && (
                            <Table
                                headers={[t('wi.policies.test_col_identity'), t('wi.policies.test_col_status'), t('wi.policies.test_col_policy')]}
                                testId='wi-policy-test-results'
                            >
                                {testRows.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={3}
                                            className='wi-muted'
                                        >
                                            {t('wi.policies.test_none')}
                                        </td>
                                    </tr>
                                )}
                                {testRows.map((row) => (
                                    <tr key={row.identity_id}>
                                        <td>{row.identity_name}</td>
                                        <td><StatusTag status={row.status}/></td>
                                        <td>
                                            {row.policy_name ? (
                                                <>
                                                    {row.policy_name}{' '}
                                                    {row.is_draft && (
                                                        <Tag
                                                            label={t('wi.policies.test_this_policy')}
                                                            size='small'
                                                        />
                                                    )}
                                                </>
                                            ) : '—'}
                                        </td>
                                    </tr>
                                ))}
                            </Table>
                        )}
                    </Stack>
                </Panel>

                <Panel
                    title={t('wi.policies.methods_title')}
                    subtitle={t('wi.policies.methods_subtitle')}
                >
                    <Stack>
                        <Checkbox
                            checked={form.allowed_method_types.includes('oidc_federation')}
                            onChange={(e) => set({allowed_method_types: toggle<PolicyMethodType>(form.allowed_method_types, 'oidc_federation', e.target.checked)})}
                        >
                            {t('wi.policies.method_oidc')}
                        </Checkbox>
                        <Checkbox
                            checked={form.allowed_method_types.includes('static_token')}
                            onChange={(e) => set({allowed_method_types: toggle<PolicyMethodType>(form.allowed_method_types, 'static_token', e.target.checked)})}
                        >
                            {t('wi.policies.method_static')}
                        </Checkbox>
                        <Field
                            label={t('wi.policies.field_issuers')}
                            hint={t('wi.policies.issuers_hint')}
                        >
                            <Stack gap={8}>
                                {(issuers.data || []).map((i) => (
                                    <Checkbox
                                        key={i.id}
                                        checked={(form.allowed_issuer_ids || []).includes(i.id)}
                                        onChange={(e) => set({allowed_issuer_ids: toggle(form.allowed_issuer_ids, i.id, e.target.checked)})}
                                    >
                                        {i.name}
                                    </Checkbox>
                                ))}
                                {(issuers.data || []).length === 0 && <span className='wi-muted'>{t('wi.policies.issuers_none')}</span>}
                            </Stack>
                        </Field>
                    </Stack>
                </Panel>

                <Panel
                    title={t('wi.policies.targets_title')}
                    subtitle={t('wi.policies.targets_subtitle')}
                >
                    <Stack>
                        {TARGETS.map((kind) => (
                            <Checkbox
                                key={kind}
                                checked={form.allowed_target_kinds.includes(kind)}
                                onChange={(e) => set({allowed_target_kinds: toggle(form.allowed_target_kinds, kind, e.target.checked)})}
                            >
                                {t(`wi.policies.target_${kind}` as WIMessageKey)}
                            </Checkbox>
                        ))}
                    </Stack>
                </Panel>

                <Panel
                    title={t('wi.policies.conditions_title')}
                    subtitle={t('wi.policies.conditions_subtitle')}
                >
                    <TextInput
                        label={t('wi.policies.field_cidrs')}
                        value={cidrText}
                        onChange={(e) => setCidrText(e.target.value)}
                        data-testid='wi-policy-cidrs'
                    />
                    <p className='wi-muted'>{t('wi.policies.conditions_hint')}</p>
                </Panel>

                <Panel
                    title={t('wi.policies.static_title')}
                    subtitle={t('wi.policies.static_subtitle')}
                >
                    <Stack>
                        <TextInput
                            label={t('wi.policies.field_max_age')}
                            type='number'
                            min={0}
                            value={String(form.static_rules.max_age_days)}
                            onChange={(e) => setStatic({max_age_days: Number(e.target.value)})}
                        />
                        <Switch
                            checked={form.static_rules.expiry_required}
                            onChange={(e) => setStatic({expiry_required: e.target.checked})}
                        >
                            {t('wi.policies.field_expiry_required')}
                        </Switch>
                    </Stack>
                </Panel>

                <Panel
                    title={t('wi.policies.tokens_title')}
                    subtitle={t('wi.policies.tokens_subtitle')}
                >
                    <Stack>
                        <Select
                            label={t('wi.policies.field_default_lifetime')}
                            value={String(form.token_rules.default_lifetime_secs)}
                            options={LIFETIMES.map((s) => ({value: String(s), label: t(`wi.policies.lifetime_${s}` as WIMessageKey)}))}
                            onChange={(value) => setTokens({default_lifetime_secs: Number(value)})}
                        />
                        <Select
                            label={t('wi.policies.field_max_lifetime')}
                            value={String(form.token_rules.max_lifetime_secs)}
                            options={LIFETIMES.map((s) => ({value: String(s), label: t(`wi.policies.lifetime_${s}` as WIMessageKey)}))}
                            onChange={(value) => setTokens({max_lifetime_secs: Number(value)})}
                        />
                        <TextInput
                            label={t('wi.policies.field_concurrent')}
                            type='number'
                            min={0}
                            value={String(form.token_rules.max_concurrent_tokens)}
                            onChange={(e) => setTokens({max_concurrent_tokens: Number(e.target.value)})}
                        />
                        <Switch
                            checked={form.token_rules.exchange_required}
                            onChange={(e) => setTokens({exchange_required: e.target.checked})}
                        >
                            {t('wi.policies.field_exchange_required')}
                        </Switch>
                        <Switch
                            checked={Boolean(form.token_rules.require_single_use_webhook_tokens)}
                            onChange={(e) => setTokens({require_single_use_webhook_tokens: e.target.checked})}
                        >
                            {t('wi.policies.field_single_use_webhook')}
                        </Switch>
                    </Stack>
                </Panel>

                <Panel
                    title={t('wi.policies.owners_title')}
                    subtitle={t('wi.policies.owners_subtitle')}
                >
                    <Stack>
                        <TextInput
                            label={t('wi.policies.field_min_owners')}
                            type='number'
                            min={1}
                            value={String(form.owner_rules.min_owners)}
                            onChange={(e) => setOwners({min_owners: Number(e.target.value)})}
                            data-testid='wi-policy-min-owners'
                        />
                        <TextInput
                            label={t('wi.policies.field_grace')}
                            type='number'
                            min={0}
                            step='any'
                            value={String(form.owner_rules.grace_period_days)}
                            onChange={(e) => setOwners({grace_period_days: Number(e.target.value)})}
                            data-testid='wi-policy-grace'
                        />
                    </Stack>
                </Panel>

                <ErrorText message={error}/>
                <div className='wi-actions'>
                    <Button
                        emphasis='primary'
                        loading={saving}
                        onClick={save}
                        data-testid='wi-policy-save'
                    >
                        {t('wi.common.save')}
                    </Button>
                    <Button
                        emphasis='tertiary'
                        onClick={onBack}
                    >
                        {t('wi.common.cancel')}
                    </Button>
                    {policy && !locked && (
                        <Button
                            emphasis='tertiary'
                            destructive={true}
                            onClick={remove}
                        >
                            {t('wi.common.delete')}
                        </Button>
                    )}
                </div>
            </Stack>
        </Page>
    );
};
