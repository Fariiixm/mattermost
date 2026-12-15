// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useState} from 'react';

import {Button} from '@mattermost/compass-ui/components/button';
import {EmptyState} from '@mattermost/compass-ui/components/empty-state';
import {Select} from '@mattermost/compass-ui/components/select';
import {Tag} from '@mattermost/compass-ui/components/tag';
import {TextInput} from '@mattermost/compass-ui/components/text-input';

import {AddMethodPage} from './add_method_page';
import {WORKLOAD_API_BASE, del, get, listTeamChannels, post, put} from './api';
import {Field, Notice, Page, Panel, SegmentedControl, StatusTag, Table} from './common';
import {ProviderIcon} from './provider_icon';
import type {Binding, ChannelOption, Identity, Policy, UnmanagedInventory} from './types';
import {ErrorText, Muted, Stack, TimeCell, useLoader, useT} from './util';

interface Props {
    identityId: string;
    teamId: string;
    onBack: () => void;
    onDeleted: () => void;
}

export const IdentityDetail: React.FC<Props> = ({identityId, teamId, onBack, onDeleted}) => {
    const t = useT();
    const detail = useLoader(() => get<Identity>(`/identities/${identityId}`), [identityId]);
    const policy = useLoader(() => get<Policy>(`/identities/${identityId}/policy`), [identityId]);
    const unmanaged = useLoader(() => get<UnmanagedInventory>('/unmanaged'));
    const channels = useLoader<ChannelOption[]>(() => (teamId ? listTeamChannels(teamId) : Promise.resolve([])), [teamId]);

    const [sub, setSub] = useState<'detail' | 'add_method'>('detail');
    const [notice, setNotice] = useState('');
    const [error, setError] = useState('');
    const [ownerInput, setOwnerInput] = useState('');

    // Target binding form state
    const [targetMode, setTargetMode] = useState<'create' | 'adopt'>('create');
    const [channelId, setChannelId] = useState('');
    const [webhookName, setWebhookName] = useState('');
    const [adoptWebhookRef, setAdoptWebhookRef] = useState('');
    const [savingTarget, setSavingTarget] = useState(false);

    if (sub === 'add_method' && detail.data) {
        return (
            <AddMethodPage
                identityId={identityId}
                hasBot={Boolean(detail.data.bot_user_id)}
                onBack={() => setSub('detail')}
                onDone={() => {
                    setSub('detail');
                    detail.reload();
                }}
            />
        );
    }

    const id = detail.data;
    if (!id) {
        return (
            <Page
                title={t('wi.identities.detail_title')}
                onBack={onBack}
            >
                <ErrorText message={detail.error}/>
            </Page>
        );
    }

    const governing = policy.data && policy.data.id ? policy.data : undefined;
    const callerUrl = (b: Binding) => `${window.location.origin}${WORKLOAD_API_BASE}/hooks/${b.id}`;

    const runAction = async (fn: () => Promise<unknown>, okMsg?: string) => {
        setError('');
        setNotice('');
        try {
            await fn();
            if (okMsg) {
                setNotice(okMsg);
            }
            detail.reload();
            unmanaged.reload();
        } catch (err) {
            setError((err as Error).message);
        }
    };

    const addOwner = () => {
        const value = ownerInput.trim();
        if (!value) {
            return;
        }
        runAction(async () => {
            await post(`/identities/${identityId}/owners`, {username: value});
            setOwnerInput('');
        });
    };

    const createInlineWebhook = async () => {
        const chosenChannel = channelId || channels.data?.[0]?.id || '';
        if (!chosenChannel) {
            setError(t('wi.targets.channel_required'));
            return;
        }
        setSavingTarget(true);
        setError('');
        try {
            await post(`/identities/${identityId}/bindings`, {
                kind: 'incoming_webhook',
                create_webhook: {
                    channel_id: chosenChannel,
                    display_name: webhookName.trim(),
                },
            });
            setWebhookName('');
            setNotice(t('wi.targets.created'));
            detail.reload();
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setSavingTarget(false);
        }
    };

    const adoptExistingWebhook = async () => {
        const chosenRef = adoptWebhookRef || unmanaged.data?.webhooks?.[0]?.ref || '';
        if (!chosenRef) {
            setError(t('wi.targets.webhook_required'));
            return;
        }
        setSavingTarget(true);
        setError('');
        try {
            await post(`/unmanaged/webhooks/${encodeURIComponent(chosenRef)}/adopt`, {identity_id: identityId});
            setAdoptWebhookRef('');
            setNotice(t('wi.targets.adopted'));
            detail.reload();
            unmanaged.reload();
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setSavingTarget(false);
        }
    };

    const deleteIdentity = () => {
        // eslint-disable-next-line no-alert
        if (!window.confirm(t('wi.identities.delete_confirm', {name: id.name}))) {
            return;
        }
        runAction(async () => {
            await del(`/identities/${identityId}`);
            onDeleted();
        });
    };

    const methods = id.methods || [];
    const bindings = id.bindings || [];
    const owners = id.owners || [];

    return (
        <Page
            title={id.name}
            onBack={onBack}
            trailing={
                <div className='wi-actions'>
                    {id.status === 'suspended' ? (
                        <Button
                            emphasis='secondary'
                            onClick={() => runAction(() => post(`/identities/${identityId}/resume`), t('wi.identities.resumed'))}
                            data-testid='wi-resume-identity'
                        >
                            {t('wi.identities.resume')}
                        </Button>
                    ) : (
                        <Button
                            emphasis='secondary'
                            destructive={true}
                            onClick={() => runAction(() => post(`/identities/${identityId}/suspend`), t('wi.identities.suspended'))}
                            data-testid='wi-suspend-identity'
                        >
                            {t('wi.identities.suspend')}
                        </Button>
                    )}
                    <Button
                        emphasis='secondary'
                        destructive={true}
                        onClick={() => runAction(() => post(`/identities/${identityId}/end-tokens`), t('wi.identities.tokens_ended'))}
                        data-testid='wi-end-tokens'
                    >
                        {t('wi.identities.end_tokens')}
                    </Button>
                    <Button
                        emphasis='tertiary'
                        destructive={true}
                        onClick={deleteIdentity}
                    >
                        {t('wi.common.delete')}
                    </Button>
                </div>
            }
        >
            <Stack>
                <div className='wi-row'>
                    <StatusTag status={id.status}/>
                    {id.bot_username && (
                        <Tag
                            label={`@${id.bot_username}`}
                            size='small'
                        />
                    )}
                    {!id.bot_user_id && (
                        <Tag
                            label={t('wi.identities.webhook_only')}
                            size='small'
                        />
                    )}
                    {id.bot_user_id && (
                        <Tag
                            label={id.use_workload_identity ? t('wi.identities.bot_enforced') : t('wi.identities.bot_legacy_allowed')}
                            type={id.use_workload_identity ? 'success' : 'warning'}
                            size='small'
                        />
                    )}
                    {governing && <Muted>{t('wi.identities.governed_by', {name: governing.name})}</Muted>}
                </div>

                {id.bot_user_id && !id.use_workload_identity && (
                    <>
                        <Notice
                            type='warning'
                            title={t('wi.identities.bot_enforcement_notice')}
                            description={t('wi.identities.bot_enforcement_hint')}
                        />
                        <div>
                            <Button
                                emphasis='secondary'
                                size='small'
                                onClick={() => runAction(() => put(`/identities/${identityId}/bot-enforcement`, {use_workload_identity: true}), t('wi.identities.bot_enforcement_enabled'))}
                                data-testid='wi-enable-bot-enforcement'
                            >
                                {t('wi.identities.enable_bot_enforcement')}
                            </Button>
                        </div>
                    </>
                )}

                {notice && <Notice title={notice}/>}
                <ErrorText message={error || detail.error}/>

                <Panel
                    title={t('wi.methods.panel_title')}
                    actions={
                        <Button
                            emphasis='primary'
                            size='small'
                            onClick={() => setSub('add_method')}
                            data-testid='wi-add-method'
                        >
                            {t('wi.methods.add')}
                        </Button>
                    }
                >
                    {methods.length === 0 ? (
                        <EmptyState
                            title={t('wi.methods.empty_title')}
                            description={t('wi.methods.empty_description')}
                            action={{children: t('wi.methods.add'), onClick: () => setSub('add_method')}}
                        />
                    ) : (
                        <Table
                            headers={[t('wi.methods.col_name'), t('wi.methods.col_type'), t('wi.methods.col_status'), t('wi.methods.col_last_used'), '']}
                            testId='wi-methods-table'
                        >
                            {methods.map((m) => {
                                const pinned = m.oidc_config?.pinned_ids;
                                return (
                                    <tr key={m.id}>
                                        <td>
                                            <div className='wi-issuer-cell'>
                                                {m.template && <ProviderIcon template={m.template}/>}
                                                <div className='wi-cell-main'>
                                                    <div className='wi-primary'>{m.name}</div>
                                                    {pinned && Object.keys(pinned).length > 0 && (
                                                        <div className='wi-sub'>
                                                            {t('wi.methods.pinned_claims', {
                                                                claims: Object.entries(pinned).map(([k, v]) => `${k}=${v}`).join(', '),
                                                            })}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td>{m.type === 'oidc_federation' ? t('wi.methods.type_oidc') : t('wi.methods.type_static')}</td>
                                        <td><StatusTag status={m.enabled ? 'active' : 'suspended'}/></td>
                                        <td><TimeCell millis={m.last_used_at}/></td>
                                        <td>
                                            <div className='wi-actions'>
                                                <Button
                                                    emphasis='tertiary'
                                                    size='small'
                                                    destructive={true}
                                                    onClick={() => runAction(() => del(`/identities/${identityId}/methods/${m.id}`))}
                                                >
                                                    {t('wi.common.delete')}
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </Table>
                    )}
                </Panel>

                <Panel
                    title={t('wi.targets.panel_title')}
                    subtitle={t('wi.targets.panel_subtitle')}
                >
                    <Stack>
                        {bindings.length > 0 && (
                            <Table
                                headers={[t('wi.targets.col_target'), t('wi.targets.col_caller_url'), t('wi.targets.col_legacy'), '']}
                                testId='wi-bindings-table'
                            >
                                {bindings.map((b) => (
                                    <tr key={b.id}>
                                        <td>
                                            <div className='wi-primary'>{b.display_name || b.kind}</div>
                                            <div className='wi-sub'>{b.target_ref}</div>
                                        </td>
                                        <td>
                                            {b.kind === 'incoming_webhook' ? (
                                                <code
                                                    className='wi-subject'
                                                    data-testid={`wi-caller-url-${b.id}`}
                                                >
                                                    {callerUrl(b)}
                                                </code>
                                            ) : '—'}
                                        </td>
                                        <td>
                                            {b.kind === 'incoming_webhook' && b.legacy_url_active && (
                                                <Tag
                                                    label={t('wi.targets.legacy_url_active')}
                                                    type='warning'
                                                    size='small'
                                                />
                                            )}
                                            {b.kind === 'incoming_webhook' && !b.legacy_url_active && (
                                                <Tag
                                                    label={t('wi.targets.legacy_url_disabled')}
                                                    type='success'
                                                    size='small'
                                                />
                                            )}
                                        </td>
                                        <td>
                                            <div className='wi-actions'>
                                                {b.kind === 'incoming_webhook' && (
                                                    <Button
                                                        emphasis='secondary'
                                                        size='small'
                                                        onClick={() => runAction(() => post(`/identities/${identityId}/bindings/${b.id}/rotate`), t('wi.targets.rotated'))}
                                                        data-testid={`wi-rotate-binding-${b.id}`}
                                                    >
                                                        {t('wi.targets.rotate')}
                                                    </Button>
                                                )}
                                                <Button
                                                    emphasis='tertiary'
                                                    size='small'
                                                    destructive={true}
                                                    onClick={() => runAction(() => del(`/identities/${identityId}/bindings/${b.id}`))}
                                                >
                                                    {t('wi.common.remove')}
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </Table>
                        )}

                        <Field label={t('wi.targets.add_webhook')}>
                            <SegmentedControl
                                role='radiogroup'
                                aria-label={t('wi.targets.add_webhook')}
                                options={[
                                    {key: 'create', label: t('wi.targets.mode_create')},
                                    {key: 'adopt', label: t('wi.targets.mode_adopt')},
                                ]}
                                value={targetMode}
                                onChange={(key) => setTargetMode(key as 'create' | 'adopt')}
                            />
                        </Field>

                        {targetMode === 'create' ? (
                            <div className='wi-form'>
                                <Stack gap={12}>
                                    <Select
                                        label={t('wi.targets.field_channel')}
                                        value={channelId || channels.data?.[0]?.id || ''}
                                        options={(channels.data || []).map((c) => ({value: c.id, label: c.display_name || c.name}))}
                                        onChange={(value) => setChannelId(value)}
                                        data-testid='wi-webhook-channel'
                                    />
                                    <TextInput
                                        label={t('wi.targets.field_name')}
                                        value={webhookName}
                                        onChange={(e) => setWebhookName(e.target.value)}
                                        data-testid='wi-webhook-name'
                                    />
                                    <div>
                                        <Button
                                            emphasis='primary'
                                            size='small'
                                            loading={savingTarget}
                                            onClick={createInlineWebhook}
                                            data-testid='wi-create-webhook-submit'
                                        >
                                            {t('wi.targets.create_button')}
                                        </Button>
                                    </div>
                                </Stack>
                            </div>
                        ) : (
                            <div className='wi-form'>
                                <Stack gap={12}>
                                    <Select
                                        label={t('wi.targets.field_existing_webhook')}
                                        value={adoptWebhookRef || unmanaged.data?.webhooks?.[0]?.ref || ''}
                                        options={(unmanaged.data?.webhooks || []).map((w) => ({
                                            value: w.ref,
                                            label: w.display_name || t('wi.unmanaged.unnamed_webhook'),
                                        }))}
                                        onChange={(value) => setAdoptWebhookRef(value)}
                                        data-testid='wi-adopt-webhook-select'
                                    />
                                    {(unmanaged.data?.webhooks || []).length === 0 && (
                                        <Muted>{t('wi.targets.no_unmanaged_webhooks')}</Muted>
                                    )}
                                    <div>
                                        <Button
                                            emphasis='primary'
                                            size='small'
                                            loading={savingTarget}
                                            disabled={(unmanaged.data?.webhooks || []).length === 0}
                                            onClick={adoptExistingWebhook}
                                            data-testid='wi-adopt-webhook-submit'
                                        >
                                            {t('wi.targets.adopt_button')}
                                        </Button>
                                    </div>
                                </Stack>
                            </div>
                        )}
                    </Stack>
                </Panel>

                <Panel title={t('wi.owners.panel_title')}>
                    <Stack>
                        <Table
                            headers={[t('wi.owners.col_owner'), t('wi.owners.col_status'), '']}
                            testId='wi-owners-table'
                        >
                            {owners.map((o) => (
                                <tr key={o.user_id}>
                                    <td>{o.username ? `@${o.username}` : o.user_id}</td>
                                    <td><StatusTag status={o.active ? 'active' : 'suspended'}/></td>
                                    <td>
                                        <Button
                                            emphasis='tertiary'
                                            size='small'
                                            destructive={true}
                                            onClick={() => runAction(() => del(`/identities/${identityId}/owners/${o.user_id}`))}
                                        >
                                            {t('wi.common.remove')}
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </Table>
                        <div className='wi-row'>
                            <TextInput
                                label={t('wi.owners.add_label')}
                                value={ownerInput}
                                onChange={(e) => setOwnerInput(e.target.value)}
                                placeholder={t('wi.owners.add_placeholder')}
                            />
                            <Button
                                emphasis='secondary'
                                size='small'
                                onClick={addOwner}
                            >
                                {t('wi.owners.add_button')}
                            </Button>
                        </div>
                    </Stack>
                </Panel>
            </Stack>
        </Page>
    );
};
