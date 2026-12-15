// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useEffect, useState} from 'react';

import {Button} from '@mattermost/compass-ui/components/button';
import {Select} from '@mattermost/compass-ui/components/select';
import {TextInput} from '@mattermost/compass-ui/components/text-input';

import {get, post} from './api';
import {Field, Notice, Page, Panel, SegmentedControl} from './common';
import {ProviderIcon} from './provider_icon';
import type {BotToken, Check, Issuer, Preview, TemplateInfo} from './types';
import {ErrorText, Stack, useLoader, useT} from './util';

interface Props {
    identityId: string;
    hasBot: boolean;
    onDone: () => void;
    onBack: () => void;
}

export const AddMethodPage: React.FC<Props> = ({identityId, hasBot, onDone, onBack}) => {
    const t = useT();
    const issuers = useLoader(() => get<Issuer[]>('/issuers'));
    const templates = useLoader(() => get<TemplateInfo[]>('/templates'));
    const staticTokens = useLoader(() => (hasBot ? get<BotToken[]>(`/identities/${identityId}/bot-tokens`) : Promise.resolve([])), [identityId, hasBot]);

    const [methodType, setMethodType] = useState<'oidc_federation' | 'static_token'>('oidc_federation');
    const [name, setName] = useState('');
    const [issuerId, setIssuerId] = useState('');
    const [params, setParams] = useState<Record<string, string>>({});
    const [audience, setAudience] = useState('');
    const [tokenId, setTokenId] = useState('');
    const [preview, setPreview] = useState<Preview | null>(null);
    const [sampleToken, setSampleToken] = useState('');
    const [diag, setDiag] = useState<{checks: Check[]; passed: boolean} | null>(null);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    const enabledIssuers = (issuers.data || []).filter((i) => i.enabled);
    const issuer = enabledIssuers.find((i) => i.id === issuerId);
    const template = (templates.data || []).find((x) => x.id === issuer?.template);

    useEffect(() => {
        if (!issuerId && enabledIssuers.length > 0) {
            setIssuerId(enabledIssuers[0].id);
        }
    }, [enabledIssuers, issuerId]);

    useEffect(() => {
        if (methodType !== 'oidc_federation' || !issuer) {
            setPreview(null);
            return undefined;
        }
        const timer = window.setTimeout(async () => {
            try {
                const res = await post<Preview>('/method-preview', {
                    issuer_id: issuer.id,
                    template_params: params,
                    audience,
                    identity_id: identityId,
                });
                setPreview(res);
            } catch {
                setPreview(null);
            }
        }, 200);
        return () => window.clearTimeout(timer);
    }, [methodType, issuer, params, audience, identityId]);

    const runDiagnostic = async () => {
        if (!issuer || !sampleToken.trim()) {
            return;
        }
        setDiag(null);
        setError('');
        try {
            const res = await post<{checks: Check[]; passed: boolean}>('/method-test', {
                issuer_id: issuer.id,
                template_params: params,
                audience,
                token: sampleToken.trim(),
            });
            setDiag(res);
        } catch (err) {
            setError((err as Error).message);
        }
    };

    const save = async () => {
        setSaving(true);
        setError('');
        try {
            const body = methodType === 'oidc_federation' ? {
                name,
                type: 'oidc_federation',
                issuer_id: issuerId,
                template_params: params,
                audience,
            } : {
                name,
                type: 'static_token',
                token_id: tokenId,
            };
            await post(`/identities/${identityId}/methods`, body);
            onDone();
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setSaving(false);
        }
    };

    const adoptableTokens = (staticTokens.data || []).filter((tok) => !tok.adopted);

    return (
        <Page
            title={t('wi.methods.add_title')}
            onBack={onBack}
        >
            <Stack>
                <Panel title={t('wi.methods.panel_title')}>
                    <div className='wi-form'>
                        <Stack>
                            {hasBot && (
                                <Field label={t('wi.methods.type')}>
                                    <SegmentedControl
                                        role='radiogroup'
                                        aria-label={t('wi.methods.type')}
                                        options={[
                                            {key: 'oidc_federation', label: t('wi.methods.type_oidc')},
                                            {key: 'static_token', label: t('wi.methods.type_static')},
                                        ]}
                                        value={methodType}
                                        onChange={(key) => setMethodType(key as 'oidc_federation' | 'static_token')}
                                    />
                                </Field>
                            )}

                            <TextInput
                                label={t('wi.methods.field_name')}
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                data-testid='wi-method-name'
                            />

                            {methodType === 'oidc_federation' ? (
                                <>
                                    <Select
                                        label={t('wi.methods.field_issuer')}
                                        value={issuerId}
                                        options={enabledIssuers.map((i) => ({value: i.id, label: i.name}))}
                                        onChange={(value) => {
                                            setIssuerId(value);
                                            setParams({});
                                            setDiag(null);
                                        }}
                                        data-testid='wi-method-issuer'
                                    />
                                    {enabledIssuers.length === 0 && (
                                        <Notice
                                            type='warning'
                                            title={t('wi.methods.no_issuers')}
                                        />
                                    )}
                                    {template && (
                                        <div className='wi-provider-badge'>
                                            <ProviderIcon template={template.id}/>
                                            <span>{template.name}</span>
                                        </div>
                                    )}
                                    {template?.fields.map((field) => (
                                        field.options && field.options.length > 0 ? (
                                            <Select
                                                key={field.key}
                                                label={field.label}
                                                value={params[field.key] || field.options[0]}
                                                options={field.options.map((opt) => ({value: opt, label: opt}))}
                                                onChange={(value) => setParams((p) => ({...p, [field.key]: value}))}
                                            />
                                        ) : (
                                            <TextInput
                                                key={field.key}
                                                label={field.label}
                                                value={params[field.key] || ''}
                                                onChange={(e) => setParams((p) => ({...p, [field.key]: e.target.value}))}
                                                data-testid={`wi-method-param-${field.key}`}
                                            />
                                        )
                                    ))}
                                    <TextInput
                                        label={t('wi.methods.field_audience')}
                                        value={audience}
                                        onChange={(e) => setAudience(e.target.value)}
                                    />
                                    {preview && preview.rules.length > 0 && (
                                        <Field label={t('wi.methods.preview_rules')}>
                                            <pre className='wi-pre'>
                                                {preview.rules.map((r) => `${r.check}: ${r.must}`).join('\n')}
                                            </pre>
                                        </Field>
                                    )}
                                    {preview && preview.snippet && (
                                        <Field label={t('wi.methods.preview_snippet')}>
                                            <pre className='wi-pre'>{preview.snippet}</pre>
                                        </Field>
                                    )}
                                    {issuer && (
                                        <Field
                                            label={t('wi.methods.test_token')}
                                            hint={t('wi.methods.test_token_hint')}
                                        >
                                            <textarea
                                                className='wi-textarea'
                                                rows={3}
                                                value={sampleToken}
                                                onChange={(e) => setSampleToken(e.target.value)}
                                                placeholder='eyJhbGciOi...'
                                            />
                                            <div className='wi-actions'>
                                                <Button
                                                    emphasis='secondary'
                                                    size='small'
                                                    onClick={runDiagnostic}
                                                    disabled={!sampleToken.trim()}
                                                >
                                                    {t('wi.methods.test_token_button')}
                                                </Button>
                                            </div>
                                            {diag && (
                                                <Notice
                                                    type={diag.passed ? 'success' : 'danger'}
                                                    title={diag.passed ? t('wi.methods.test_matched') : t('wi.methods.test_failed')}
                                                    description={diag.checks.map((c) => `${c.name}: ${c.result}${c.detail ? ` (${c.detail})` : ''}`).join(' · ')}
                                                />
                                            )}
                                        </Field>
                                    )}
                                </>
                            ) : (
                                <Select
                                    label={t('wi.methods.field_static_token')}
                                    value={tokenId || adoptableTokens[0]?.id || ''}
                                    options={adoptableTokens.map((tok) => ({
                                        value: tok.id,
                                        label: tok.description || tok.id,
                                    }))}
                                    onChange={(value) => setTokenId(value)}
                                />
                            )}

                            <ErrorText message={error}/>
                            <div className='wi-actions'>
                                <Button
                                    emphasis='primary'
                                    loading={saving}
                                    onClick={save}
                                    data-testid='wi-method-save'
                                >
                                    {t('wi.common.save')}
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
            </Stack>
        </Page>
    );
};
