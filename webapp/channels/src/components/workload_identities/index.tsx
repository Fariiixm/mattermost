// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React from 'react';

import type {Team} from '@mattermost/types/teams';

import {ActivityPage} from './activity_page';
import {IdentitiesPage} from './identities_page';
import {IssuersPage} from './issuers_page';
import {PoliciesPage} from './policies_page';

export {ActivityPage} from './activity_page';
export {IdentitiesPage} from './identities_page';
export {IssuersPage} from './issuers_page';
export {PoliciesPage} from './policies_page';

export const IdentitiesBackstagePage: React.FC<{team: Team}> = ({team}) => (
    <IdentitiesPage teamId={team.id}/>
);

export const IssuersConsolePage: React.FC = () => <IssuersPage/>;
export const PoliciesConsolePage: React.FC = () => <PoliciesPage/>;
export const ActivityConsolePage: React.FC = () => <ActivityPage/>;
