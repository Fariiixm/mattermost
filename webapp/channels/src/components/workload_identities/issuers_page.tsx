// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useState} from 'react';

import {Button} from '@mattermost/compass-ui/components/button';
import {EmptyState} from '@mattermost/compass-ui/components/empty-state';
import {Select} from '@mattermost/compass-ui/components/select';
import {Switch} from '@mattermost/compass-ui/components/switch';
import {TextInput} from '@mattermost/compass-ui/components/text-input';

import {del, get, post, put} from './api';
import {Field, Notice, Page, Panel, Table} from './common';
import {ProviderIcon} from './provider_icon';
import type {Issuer, TemplateInfo} from './types';
import {ErrorText, Stack, formatTime, relativeTime, useLoader, useT} from './util';

const DEFAULT_ISSUER_URLS: Record<string, string> = {
    github_actions: 'https://token.actions.githubusercontent.com',
};

type View = {name: 'list'} | {name: 'form'; issuer?: Issuer};

const emptyIssuer = (): Partial<Issuer> => ({
    name: '',
    template: 'generic_oidc',
    issuer_url: '',
    key_source_type: 'discovery',
    jwks_url: '',
    uploaded_jwks: '',
    allowed_algs: ['RS256', 'ES256', 'PS256'],
    default_audience: '',
    enabled: true,
});

function templateName(templates: TemplateInfo[] | undefined, id: string): string {
    return templates?.find((x) => x.id === id)?.name || id;
}

export const IssuersPage: React.FC = () => {
    const t = useT();
    const [view, setView] = useState<View>({name: 'list'});
    const issuers = useLoader(() => get<Issuer[]>('/issuers'));
    const templates = useLoader(() => get<TemplateInfo[]>('/templates'), []);
    const [notice, setNotice] = useState('');
    const [testing, setTesting] = useState<string>('');

    const runTest = async (issuer: Issuer) => {
        setTesting(issuer.id);
        try {
            const res = await post<{ok: boolean; error?: string; key_count?: number}>(`/issuers/${issuer.id}/test`);
            setNotice(res.ok ? t('wi.issuers.test_ok', {count: res.key_count ?? 0}) : `${t('wi.issuers.test_failed')}: ${res.error}`);
        } catch (err) {
            setNotice((err as Error).message);
        } finally {
            setTesting('');
            issuers.reload();
        }
    };

    const remove = async (issuer: Issuer) => {
        // eslint-disable-next-line no-alert
        if (!window.confirm(t('wi.issuers.delete_confirm', {name: issuer.name}))) {
            return;
        }
        try {
            await del(`/issuers/${issuer.id}`);
            issuers.reload();
        } catch (err) {
            setNotice((err as Error).message);
        }
    };

    if (view.name === 'form') {
        return (
            <IssuerForm
                issuer={view.issuer}
                templates={templates.data || []}
                onDone={() => {
                    setView({name: 'list'});
                    issuers.reload();
                }}
                onBack={() => setView({name: 'list'})}
            />
        );
    }

    const list = issuers.data || [];
    return (
        <Page
            title={t('wi.nav.issuers')}
            trailing={
                <Button
                    emphasis='primary'
                    onClick={() => setView({name: 'form'})}
                    data-testid='wi-add-issuer'
                >
                    {t('wi.issuers.add')}
                </Button>
            }
        >
            <Stack>
                <p className='wi-muted'>{t('wi.issuers.intro')}</p>
                {notice && <Notice title={notice}/>}
                <ErrorText message={issuers.error}/>
                <Panel title={t('wi.issuers.panel_title')}>
                    {list.length === 0 && !issuers.loading ? (
                        <EmptyState
                            title={t('wi.issuers.empty_title')}
                            description={t('wi.issuers.empty_description')}
                            action={{children: t('wi.issuers.add'), onClick: () => setView({name: 'form'})}}
                        />
                    ) : (
                        <Table
                            cols={['auto', '110px', '130px', '220px']}
                            headers={[t('wi.issuers.col_name'), t('wi.issuers.col_used_by'), t('wi.issuers.col_last_test'), '']}
                            testId='wi-issuers-table'
                        >
                            {list.map((i) => (
                                <tr key={i.id}>
                                    <td>
                                        <div className='wi-issuer-cell'>
                                            <ProviderIcon template={i.template}/>
                                            <div className='wi-cell-main'>
                                                <div className='wi-primary'>{i.name}</div>
                                                <div
                                                    className='wi-sub'
                                                    title={i.issuer_url}
                                                >
                                                    {`${templateName(templates.data, i.template)} · ${i.issuer_url}`}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className='wi-nowrap'>{t('wi.issuers.used_by', {count: i.used_by ?? 0})}</td>
                                    <td
                                        className='wi-nowrap'
                                        title={i.last_tested_at ? formatTime(i.last_tested_at) : undefined}
                                    >
                                        {i.last_test_error ? <span className='wi-error'>{i.last_test_error}</span> : relativeTime(i.last_tested_at, t('wi.common.never'))}
                                    </td>
                                    <td>
                                        <div className='wi-actions'>
                                            <Button
                                                emphasis='tertiary'
                                                size='small'
                                                loading={testing === i.id}
                                                onClick={() => runTest(i)}
                                            >
                                                {t('wi.issuers.test')}
                                            </Button>
                                            <Button
                                                emphasis='tertiary'
                                                size='small'
                                                onClick={() => setView({name: 'form', issuer: i})}
                                            >
                                                {t('wi.common.edit')}
                                            </Button>
                                            <Button
                                                emphasis='tertiary'
                                                size='small'
                                                destructive={true}
                                                disabled={(i.used_by ?? 0) > 0}
                                                onClick={() => remove(i)}
                                            >
                                                {t('wi.common.delete')}
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </Table>
                    )}
                </Panel>
            </Stack>
        </Page>
    );
};

const IssuerForm: React.FC<{issuer?: Issuer; templates: TemplateInfo[]; onDone: () => void; onBack: () => void}> = ({issuer, templates, onDone, onBack}) => {
    const t = useT();
    const [form, setForm] = useState<Partial<Issuer>>(issuer ? {...issuer} : emptyIssuer());
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const set = (patch: Partial<Issuer>) => setForm((f) => ({...f, ...patch}));

    const save = async () => {
        setSaving(true);
        setError('');
        try {
            if (issuer) {
                await put(`/issuers/${issuer.id}`, form);
            } else {
                await post('/issuers', form);
            }
            onDone();
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <Page
            title={issuer ? t('wi.issuers.edit_title') : t('wi.issuers.add')}
            onBack={onBack}
        >
            <Panel title={t('wi.issuers.form_title')}>
                <div className='wi-form'>
                    <Stack>
                        <Field label={t('wi.issuers.field_template')}>
                            <div
                                className='wi-template-grid'
                                role='radiogroup'
                                aria-label={t('wi.issuers.field_template')}
                            >
                                {templates.map((x) => {
                                    const selected = form.template === x.id;
                                    return (
                                        <button
                                            key={x.id}
                                            type='button'
                                            role='radio'
                                            aria-checked={selected}
                                            className={`wi-template-card${selected ? ' wi-template-card--selected' : ''}`}
                                            data-testid={`wi-template-${x.id}`}
                                            onClick={() => {
                                                const patch: Partial<Issuer> = {template: x.id};
                                                if (!form.issuer_url && DEFAULT_ISSUER_URLS[x.id]) {
                                                    patch.issuer_url = DEFAULT_ISSUER_URLS[x.id];
                                                }
                                                set(patch);
                                            }}
                                        >
                                            <ProviderIcon template={x.id}/>
                                            <span className='wi-template-card-name'>{x.name}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </Field>
                        <TextInput
                            label={t('wi.issuers.field_name')}
                            value={form.name || ''}
                            onChange={(e) => set({name: e.target.value})}
                            data-testid='wi-issuer-name'
                        />
                        <TextInput
                            label={t('wi.issuers.field_url')}
                            value={form.issuer_url || ''}
                            onChange={(e) => set({issuer_url: e.target.value})}
                            data-testid='wi-issuer-url'
                        />
                        <Select
                            label={t('wi.issuers.field_keys')}
                            value={form.key_source_type}
                            options={[
                                {value: 'discovery', label: t('wi.issuers.keys_discovery')},
                                {value: 'jwks_url', label: t('wi.issuers.keys_jwks_url')},
                                {value: 'uploaded', label: t('wi.issuers.keys_uploaded')},
                            ]}
                            onChange={(value) => set({key_source_type: value as Issuer['key_source_type']})}
                        />
                        {form.key_source_type === 'jwks_url' && (
                            <TextInput
                                label={t('wi.issuers.field_jwks_url')}
                                value={form.jwks_url || ''}
                                onChange={(e) => set({jwks_url: e.target.value})}
                            />
                        )}
                        {form.key_source_type === 'uploaded' && (
                            <Field label={t('wi.issuers.field_uploaded')}>
                                <textarea
                                    className='wi-textarea'
                                    value={form.uploaded_jwks || ''}
                                    onChange={(e) => set({uploaded_jwks: e.target.value})}
                                    rows={6}
                                />
                            </Field>
                        )}
                        <TextInput
                            label={t('wi.issuers.field_algs')}
                            value={(form.allowed_algs || []).join(', ')}
                            onChange={(e) => set({allowed_algs: e.target.value.split(',').map((s) => s.trim()).filter(Boolean)})}
                        />
                        <TextInput
                            label={t('wi.issuers.field_audience')}
                            value={form.default_audience || ''}
                            onChange={(e) => set({default_audience: e.target.value})}
                        />
                        <Switch
                            checked={form.enabled ?? true}
                            onChange={(e) => set({enabled: e.target.checked})}
                        >
                            {t('wi.issuers.field_enabled')}
                        </Switch>
                        <ErrorText message={error}/>
                        <div className='wi-actions'>
                            <Button
                                emphasis='tertiary'
                                onClick={onBack}
                            >
                                {t('wi.common.cancel')}
                            </Button>
                            <Button
                                emphasis='primary'
                                loading={saving}
                                onClick={save}
                                data-testid='wi-issuer-save'
                            >
                                {t('wi.common.save')}
                            </Button>
                        </div>
                    </Stack>
                </div>
            </Panel>
        </Page>
    );
};
