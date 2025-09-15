#!/usr/bin/env node
import 'source-map-support/register';
import { App, Environment } from 'aws-cdk-lib';
import { ApiStudentsCdkTsStack } from '../lib/api-students-cdk-ts-stack';

const app = new App();
new ApiStudentsCdkTsStack(app, 'ApiStudentsCdkTsStack', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION,
  } as Environment,
});

