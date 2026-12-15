// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useState} from 'react';

import {Button} from '@mattermost/compass-ui/components/button';
import {EmptyState} from '@mattermost/compass-ui/components/empty-state';
import {Select} from '@mattermost/compass-ui/components/select';
import {Tag} from '@mattermost/compass-ui/components/tag';
import {TextInput} from '@mattermost/compass-ui/components/text-input';

import {get, post} from './api';
import {Field, Notice, Page, Panel, SegmentedControl, StatusTag, Table} from './common';
import {IdentityDetail} from './identity_detail';
import type {Identity, UnmanagedInventory} from './types';
import {ErrorText, Muted, Stack, TimeCell, useLoader, useT} from './util';

type View = {name: 'list'} | {name: 'detail'; id: string} | {name: 'add'; initialBotUserId?: string; initialName?: string};
type BotMode = 'new' | 'existing' | 'none';

interface Props {
    teamId: string;
}

export const IdentitiesPage: React.FC<Props> = ({teamId}) => {
    const t = useT();
    const [view, setView] = useState<View>({name: 'list'});
    const [tab, setTab] = useState<'managed' | 'unmanaged'>('managed');
    const [notice, setNotice] = useState('');
    const identities = useLoader(() => get<Identity[]>('/identities'));
    const unmanaged = useLoader(() => get<UnmanagedInventory>('/unmanaged'));

    if (view.name === 'detail') {
        return (
            <IdentityDetail
                identityId={view.id}
                teamId={teamId}
                onBack={() => {
                    setView({name: 'list'});
                    identities.reload();
                    unmanaged.reload();
                }}
                onDeleted={() => {
                    setView({name: 'list'});
                    identities.reload();
                    unmanaged.reload();
                }}
            />
        );
    }

    if (view.name === 'add') {
        return (
            <AddIdentity
                unmanaged={unmanaged.data}
                initialBotUserId={view.initialBotUserId}
                initialName={view.initialName}
                onBack={() => setView({name: 'list'})}
                onCreated={(created) => {
                    identities.reload();
                    unmanaged.reload();
                    setView({name: 'detail', id: created.id});
                }}
            />
        );
    }

    const adoptWebhookAsNew = async (ref: string, displayName: string) => {
        setNotice('');
        try {
            const created = await post<Identity>('/identities', {
                name: displayName || t('wi.identities.adopted_webhook_name'),
            });
            await post(`/unmanaged/webhooks/${encodeURIComponent(ref)}/adopt`, {
                identity_id: created.id,
            });
            identities.reload();
            unmanaged.reload();
            setView({name: 'detail', id: created.id});
        } catch (err) {
            setNotice((err as Error).message);
        }
    };

    const list = identities.data || [];
    const unmanagedBots = unmanaged.data?.bots || [];
    const unmanagedWebhooks = unmanaged.data?.webhooks || [];

    return (
        <Page
            title={t('wi.nav.identities')}
            trailing={
                <Button
                    emphasis='primary'
                    onClick={() => setView({name: 'add'})}
                    data-testid='wi-add-identity'
                >
                    {t('wi.identities.add')}
                </Button>
            }
        >
            <Stack>
                <p className='wi-muted'>{t('wi.identities.intro')}</p>
                {notice && (
                    <Notice
                        type='danger'
                        title={notice}
                    />
                )}
                <ErrorText message={identities.error || unmanaged.error}/>

                <div>
                    <SegmentedControl
                        role='tablist'
                        aria-label={t('wi.nav.identities')}
                        options={[
                            {key: 'managed', label: t('wi.identities.tab_managed', {count: list.length})},
                            {key: 'unmanaged', label: t('wi.identities.tab_unmanaged', {count: unmanagedBots.length + unmanagedWebhooks.length})},
                        ]}
                        value={tab}
                        onChange={(key) => setTab(key as 'managed' | 'unmanaged')}
                    />
                </div>

                {tab === 'managed' ? (
                    <Panel title={t('wi.identities.panel_title')}>
                        {list.length === 0 && !identities.loading ? (
                            <EmptyState
                                title={t('wi.identities.empty_title')}
                                description={t('wi.identities.empty_description')}
                                action={{children: t('wi.identities.add'), onClick: () => setView({name: 'add'})}}
                            />
                        ) : (
                            <Table
                                headers={[t('wi.identities.col_name'), t('wi.identities.col_bot'), t('wi.identities.col_status'), t('wi.identities.col_last_used'), '']}
                                testId='wi-identities-table'
                            >
                                {list.map((i) => (
                                    <tr key={i.id}>
                                        <td>
                                            <div className='wi-primary'>{i.name}</div>
                                            {i.description && <div className='wi-sub'>{i.description}</div>}
                                        </td>
                                        <td>{i.bot_username ? `@${i.bot_username}` : <Muted>{t('wi.identities.webhook_only')}</Muted>}</td>
                                        <td><StatusTag status={i.status}/></td>
                                        <td><TimeCell millis={i.last_authenticated}/></td>
                                        <td>
                                            <div className='wi-actions'>
                                                <Button
                                                    emphasis='tertiary'
                                                    size='small'
                                                    onClick={() => setView({name: 'detail', id: i.id})}
                                                    data-testid={`wi-manage-${i.id}`}
                                                >
                                                    {t('wi.identities.manage')}
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </Table>
                        )}
                    </Panel>
                ) : (
                    <Stack>
                        <Panel title={t('wi.unmanaged.bots_title')}>
                            {unmanagedBots.length === 0 ? (
                                <Muted>{t('wi.unmanaged.bots_empty')}</Muted>
                            ) : (
                                <Table
                                    headers={[t('wi.unmanaged.col_bot'), t('wi.identities.col_status'), '']}
                                    testId='wi-unmanaged-bots-table'
                                >
                                    {unmanagedBots.map((b) => (
                                        <tr key={b.user_id}>
                                            <td>
                                                <div className='wi-primary'>{b.display_name || `@${b.username}`}</div>
                                                <div className='wi-sub'>{`@${b.username}`}</div>
                                            </td>
                                            <td>
                                                <Tag
                                                    label={b.adoptable ? t('wi.status.active') : (b.reason || t('wi.status.disabled'))}
                                                    type={b.adoptable ? 'success' : 'default'}
                                                    size='small'
                                                />
                                            </td>
                                            <td>
                                                <div className='wi-actions'>
                                                    <Button
                                                        emphasis='secondary'
                                                        size='small'
                                                        disabled={!b.adoptable}
                                                        onClick={() => setView({name: 'add', initialBotUserId: b.user_id, initialName: b.display_name || b.username})}
                                                        data-testid={`wi-adopt-bot-${b.user_id}`}
                                                    >
                                                        {t('wi.unmanaged.adopt')}
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </Table>
                            )}
                        </Panel>

                        <Panel title={t('wi.unmanaged.webhooks_title')}>
                            {unmanagedWebhooks.length === 0 ? (
                                <Muted>{t('wi.unmanaged.webhooks_empty')}</Muted>
                            ) : (
                                <Table
                                    headers={[t('wi.unmanaged.col_webhook'), '']}
                                    testId='wi-unmanaged-webhooks-table'
                                >
                                    {unmanagedWebhooks.map((w) => (
                                        <tr key={w.ref}>
                                            <td>
                                                <div className='wi-primary'>{w.display_name || t('wi.unmanaged.unnamed_webhook')}</div>
                                            </td>
                                            <td>
                                                <div className='wi-actions'>
                                                    <Button
                                                        emphasis='secondary'
                                                        size='small'
                                                        onClick={() => adoptWebhookAsNew(w.ref, w.display_name)}
                                                        data-testid={`wi-adopt-webhook-${w.ref}`}
                                                    >
                                                        {t('wi.unmanaged.adopt')}
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </Table>
                            )}
                        </Panel>
                    </Stack>
                )}
            </Stack>
        </Page>
    );
};

interface AddIdentityProps {
    unmanaged?: UnmanagedInventory;
    initialBotUserId?: string;
    initialName?: string;
    onBack: () => void;
    onCreated: (identity: Identity) => void;
}

const AddIdentity: React.FC<AddIdentityProps> = ({unmanaged, initialBotUserId, initialName, onBack, onCreated}) => {
    const t = useT();
    const adoptableBots = (unmanaged?.bots || []).filter((b) => b.adoptable);
    const [name, setName] = useState(initialName || '');
    const [description, setDescription] = useState('');
    const [labelsText, setLabelsText] = useState('');
    const [botMode, setBotMode] = useState<BotMode>(initialBotUserId ? 'existing' : 'new');
    const [botUsername, setBotUsername] = useState('');
    const [botDisplayName, setBotDisplayName] = useState('');
    const [existingBotId, setExistingBotId] = useState(initialBotUserId || adoptableBots[0]?.user_id || '');
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    const submit = async () => {
        setSaving(true);
        setError('');
        try {
            const labels = labelsText.split(',').map((s) => s.trim()).filter(Boolean);
            const body: Record<string, unknown> = {
                name: name.trim(),
                description: description.trim(),
                labels,
            };
            if (botMode === 'new') {
                body.create_bot = {
                    username: botUsername.trim(),
                    display_name: botDisplayName.trim() || name.trim(),
                };
            } else if (botMode === 'existing') {
                body.bot_user_id = existingBotId || adoptableBots[0]?.user_id || '';
            }
            const created = await post<Identity>('/identities', body);
            onCreated(created);
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <Page
            title={t('wi.identities.add')}
            onBack={onBack}
        >
            <Panel title={t('wi.identities.form_title')}>
                <div className='wi-form'>
                    <Stack>
                        <TextInput
                            label={t('wi.identities.field_name')}
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            data-testid='wi-identity-name'
                        />
                        <TextInput
                            label={t('wi.identities.field_description')}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                        <TextInput
                            label={t('wi.identities.field_labels')}
                            value={labelsText}
                            placeholder='prod, ci'
                            onChange={(e) => setLabelsText(e.target.value)}
                        />
                        <Field
                            label={t('wi.identities.field_bot_mode')}
                            hint={t('wi.identities.field_bot_mode_hint')}
                        >
                            <SegmentedControl
                                role='radiogroup'
                                aria-label={t('wi.identities.field_bot_mode')}
                                options={[
                                    {key: 'new', label: t('wi.identities.bot_mode_new')},
                                    {key: 'existing', label: t('wi.identities.bot_mode_existing')},
                                    {key: 'none', label: t('wi.identities.bot_mode_none')},
                                ]}
                                value={botMode}
                                onChange={(key) => setBotMode(key as BotMode)}
                            />
                        </Field>
                        {botMode === 'new' && (
                            <>
                                <TextInput
                                    label={t('wi.identities.field_bot_username')}
                                    value={botUsername}
                                    placeholder='deploy-bot'
                                    onChange={(e) => setBotUsername(e.target.value)}
                                    data-testid='wi-bot-username'
                                />
                                <TextInput
                                    label={t('wi.identities.field_bot_display_name')}
                                    value={botDisplayName}
                                    placeholder='Deploy Bot'
                                    onChange={(e) => setBotDisplayName(e.target.value)}
                                    data-testid='wi-bot-display-name'
                                />
                                <Muted>{t('wi.identities.new_bot_hint')}</Muted>
                            </>
                        )}
                        {botMode === 'existing' && (
                            adoptableBots.length > 0 ? (
                                <Select
                                    label={t('wi.identities.field_existing_bot')}
                                    value={existingBotId || adoptableBots[0].user_id}
                                    options={adoptableBots.map((b) => ({
                                        value: b.user_id,
                                        label: `${b.display_name || b.username} (@${b.username})`,
                                    }))}
                                    onChange={(value) => setExistingBotId(value)}
                                    data-testid='wi-existing-bot-select'
                                />
                            ) : (
                                <Notice
                                    type='info'
                                    title={t('wi.unmanaged.bots_empty')}
                                />
                            )
                        )}
                        {botMode === 'none' && (
                            <Muted>{t('wi.identities.webhook_only_hint')}</Muted>
                        )}
                        <ErrorText message={error}/>
                        <div className='wi-actions'>
                            <Button
                                emphasis='primary'
                                loading={saving}
                                onClick={submit}
                                data-testid='wi-identity-save'
                            >
                                {t('wi.common.create')}
                            </Button>
                            <Button
                                emphasis='tertiary'
                                onClick={onBack}
                            >
                                {t('wi.common.cancel')}
                            </Button>
                        </div>
                    </Stack>
                </div>
            </Panel>
        </Page>
    );
};
