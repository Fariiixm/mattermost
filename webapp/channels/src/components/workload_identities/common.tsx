// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React from 'react';

import {AdminPanel} from '@mattermost/compass-ui/components/admin-panel';
import {Button} from '@mattermost/compass-ui/components/button';
import {SectionNotice} from '@mattermost/compass-ui/components/section-notice';
import {Tag} from '@mattermost/compass-ui/components/tag';

import type {IdentityStatus} from './types';
import {useT} from './util';

import './workload.css';

export const Page: React.FC<{title: string; onBack?: () => void; trailing?: React.ReactNode; children: React.ReactNode}> = ({title, onBack, trailing, children}) => {
    const t = useT();
    return (
        <div
            className='wi-page'
            data-testid='wi-page'
        >
            <div className='wi-header'>
                <div className='wi-header-left'>
                    {onBack && (
                        <Button
                            emphasis='tertiary'
                            size='small'
                            onClick={onBack}
                            aria-label={t('wi.common.back')}
                        >
                            {'←'}
                        </Button>
                    )}
                    <h2 className='wi-header-title'>{title}</h2>
                </div>
                {trailing && <div className='wi-actions'>{trailing}</div>}
            </div>
            <div className='wi-page-body'>{children}</div>
        </div>
    );
};

export const Panel: React.FC<{title: string; subtitle?: string; actions?: React.ReactNode; headerActions?: React.ReactNode; children: React.ReactNode}> = ({title, subtitle, actions, headerActions, children}) => (
    <AdminPanel
        title={title}
        subtitle={subtitle}
        headerActions={headerActions ?? actions}
    >
        <div className='wi-panel-body'>{children}</div>
    </AdminPanel>
);

const statusTagType: Record<IdentityStatus, 'success' | 'warning' | 'danger' | 'default'> = {
    active: 'success',
    degraded: 'warning',
    suspended: 'danger',
    disabled: 'default',
};

export const StatusTag: React.FC<{status: IdentityStatus}> = ({status}) => {
    const t = useT();
    return (
        <Tag
            label={t(`wi.status.${status}` as 'wi.status.active')}
            type={statusTagType[status]}
            size='small'
        />
    );
};

export const Notice: React.FC<{title: string; description?: string; type?: 'info' | 'warning' | 'danger' | 'success'}> = ({title, description, type = 'info'}) => (
    <SectionNotice
        title={title}
        description={description}
        type={type === 'success' ? 'info' : type}
    />
);

export const Table: React.FC<{headers: string[]; cols?: string[]; className?: string; children: React.ReactNode; testId?: string}> = ({headers, cols, className = '', children, testId}) => (
    <div className='wi-table-wrap'>
        <table
            className={`wi-table ${cols ? 'wi-table--fixed' : ''} ${className}`.trim()}
            data-testid={testId}
        >
            {cols && (
                <colgroup>
                    {cols.map((w, idx) => (
                        <col
                            key={idx}
                            style={{width: w}}
                        />
                    ))}
                </colgroup>
            )}
            <thead>
                <tr>
                    {headers.map((h, idx) => (
                        <th key={`${h}-${idx}`}>{h}</th>
                    ))}
                </tr>
            </thead>
            <tbody>{children}</tbody>
        </table>
    </div>
);

export const Field: React.FC<{label: string; hint?: string; children: React.ReactNode}> = ({label, hint, children}) => (
    <div className='wi-field'>
        <label className='wi-field-label'>{label}</label>
        {children}
        {hint && <p className='wi-muted'>{hint}</p>}
    </div>
);

export interface SegmentedOption {
    key: string;
    label: string;
}

export const SegmentedControl: React.FC<{
    options: SegmentedOption[];
    value: string;
    onChange: (key: string) => void;
    role?: 'radiogroup' | 'tablist';
    'aria-label'?: string;
}> = ({options, value, onChange, role = 'radiogroup', 'aria-label': ariaLabel}) => {
    const itemRole = role === 'tablist' ? 'tab' : 'radio';
    return (
        <div
            className='wi-segmented'
            role={role}
            aria-label={ariaLabel}
        >
            {options.map((opt) => {
                const selected = opt.key === value;
                return (
                    <button
                        key={opt.key}
                        type='button'
                        role={itemRole}
                        aria-checked={itemRole === 'radio' ? selected : undefined}
                        aria-selected={itemRole === 'tab' ? selected : undefined}
                        className={`wi-segmented-btn${selected ? ' wi-segmented-btn--active' : ''}`}
                        onClick={() => onChange(opt.key)}
                    >
                        {opt.label}
                    </button>
                );
            })}
        </div>
    );
};
