// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useState} from 'react';

import {Button} from '@mattermost/compass-ui/components/button';
import {EmptyState} from '@mattermost/compass-ui/components/empty-state';
import {Tag} from '@mattermost/compass-ui/components/tag';

import {del, get} from './api';
import {Notice, Page, Panel, Table} from './common';
import type {WIMessageKey} from './messages';
import {PolicyEditor} from './policy_editor';
import type {Policy, PolicyMode, PolicyView} from './types';
import {ErrorText, Stack, useLoader, useT} from './util';

type View = {name: 'list'} | {name: 'editor'; policy?: Policy};

const modeTagType: Record<PolicyMode, 'success' | 'warning' | 'default'> = {
    enforce: 'success',
    report_only: 'warning',
    off: 'default',
};

export const PoliciesPage: React.FC = () => {
    const t = useT();
    const [view, setView] = useState<View>({name: 'list'});
    const policies = useLoader(() => get<PolicyView[]>('/policies'));
    const [notice, setNotice] = useState('');

    const appliesSummary = (p: Policy): string => {
        if (p.applies_to.all) {
            return t('wi.policies.applies_all');
        }
        if (p.applies_to.labels?.length) {
            return t('wi.policies.applies_labels', {values: p.applies_to.labels.join(', ')});
        }
        if (p.applies_to.owner_groups?.length) {
            return t('wi.policies.applies_groups', {values: p.applies_to.owner_groups.join(', ')});
        }
        return '—';
    };

    if (view.name === 'editor') {
        return (
            <PolicyEditor
                policy={view.policy}
                onBack={() => setView({name: 'list'})}
                onDone={() => {
                    setView({name: 'list'});
                    policies.reload();
                }}
            />
        );
    }

    const remove = async (p: Policy) => {
        // eslint-disable-next-line no-alert
        if (!window.confirm(t('wi.policies.delete_confirm', {name: p.name}))) {
            return;
        }
        try {
            await del(`/policies/${p.id}`);
            policies.reload();
        } catch (err) {
            setNotice((err as Error).message);
        }
    };

    const list = policies.data || [];
    return (
        <Page
            title={t('wi.nav.policies')}
            trailing={
                <Button
                    emphasis='primary'
                    onClick={() => setView({name: 'editor'})}
                    data-testid='wi-add-policy'
                >
                    {t('wi.policies.add')}
                </Button>
            }
        >
            <Stack>
                <p className='wi-muted'>{t('wi.policies.intro')}</p>
                {notice && (
                    <Notice
                        type='danger'
                        title={notice}
                    />
                )}
                <ErrorText message={policies.error}/>
                <Panel
                    title={t('wi.policies.panel_title')}
                    subtitle={t('wi.policies.panel_subtitle')}
                >
                    {list.length === 0 && !policies.loading ? (
                        <EmptyState
                            title={t('wi.policies.empty_title')}
                            description={t('wi.policies.empty_description')}
                            action={{children: t('wi.policies.add'), onClick: () => setView({name: 'editor'})}}
                        />
                    ) : (
                        <Table
                            headers={[t('wi.policies.col_order'), t('wi.policies.col_name'), t('wi.policies.col_mode'), t('wi.policies.col_applies'), t('wi.policies.col_would_refuse'), '']}
                            testId='wi-policies-table'
                        >
                            {list.map((p, index) => (
                                <tr key={p.id}>
                                    <td>{p.built_in ? t('wi.policies.last') : index + 1}</td>
                                    <td>
                                        <strong>{p.name}</strong>
                                        {p.built_in && <div className='wi-muted'>{t('wi.policies.built_in')}</div>}
                                    </td>
                                    <td>
                                        <Tag
                                            label={t(`wi.policies.mode_${p.mode}` as WIMessageKey)}
                                            type={modeTagType[p.mode]}
                                            size='small'
                                        />
                                    </td>
                                    <td>{appliesSummary(p)}</td>
                                    <td>
                                        {p.mode === 'report_only' ? t('wi.policies.would_refuse_count', {count: p.report_only_refusals}) : '—'}
                                    </td>
                                    <td>
                                        <div className='wi-actions'>
                                            <Button
                                                emphasis='tertiary'
                                                size='small'
                                                onClick={() => setView({name: 'editor', policy: p})}
                                            >
                                                {t('wi.common.edit')}
                                            </Button>
                                            <Button
                                                emphasis='tertiary'
                                                size='small'
                                                destructive={true}
                                                disabled={p.built_in}
                                                onClick={() => remove(p)}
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
