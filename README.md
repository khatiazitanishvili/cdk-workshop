# CDK Workshop - Serverless Application with CI/CD Pipeline

A serverless application built with AWS CDK that demonstrates:
- Lambda functions with API Gateway
- DynamoDB hit counter
- CI/CD pipeline with AWS CodePipeline
- Pipeline variables for environment-based deployments

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Deployment](#deployment)
- [Usage](#usage)
  - [HitCounter API](#hitcounter-api)
  - [Hit Counter Dashboard (TableViewer)](#hit-counter-dashboard-tableviewer)
- [Testing](#testing)
- [CI/CD Pipeline](#cicd-pipeline)
- [Useful Commands](#useful-commands)
- [Cleanup](#cleanup)
- [Troubleshooting](#troubleshooting)
- [License](#license)

## Overview

This project is a **serverless web application with a hit counter** that tracks how many times each API endpoint is accessed. Here's how it works:

1. **API Endpoint**: When users access the API Gateway URL, the request goes through a hit counter Lambda function that:
   - Increments a counter in DynamoDB for the requested path
   - Calls the main "hello" Lambda function
   - Returns a greeting message with the path that was hit

2. **Hit Counter Dashboard**: A web-based dashboard displays all the hit counts stored in DynamoDB, showing:
   - Each API path that was accessed
   - The number of times each path was hit
   - Real-time statistics

3. **CI/CD Pipeline**: Automated deployment pipeline that:
   - Builds and tests code
   - Synthesizes CDK stacks
   - Deploys the application automatically
   - Supports environment-based deployments via pipeline variables
   - Triggers automatically when code is pushed to S3

## Architecture

![Architecture diagram showing Lambda, API Gateway, and DynamoDB integration](assets/GET%20httpendpoint.png)

The application exposes an AWS Lambda function with an Amazon API Gateway endpoint. Users can hit any URL path and receive a greeting response while the hit counter tracks each request.

The project consists of two main stacks:

### 1. CdkWorkshopStack

The application stack that includes:
- **Lambda Functions**: 
  - `hello.js` - Main greeting function
  - `hitcounter.js` - Hit counter wrapper function
- **API Gateway**: REST API endpoint for accessing the Lambda functions
- **DynamoDB Table**: Stores hit counts per API path
- **TableViewer**: Web interface to view DynamoDB hit counter data

### 2. WorkshopPipelineStack

The CI/CD pipeline stack that includes:
- **S3 Bucket**: Stores source code for pipeline triggers
- **CodePipeline**: 5-stage pipeline (Source, Build, UpdatePipeline, Assets, Deploy)
- **Pipeline Variables**: `ENVIRONMENT` and `VERSION` for parameterized deployments

## Prerequisites

- Node.js 18+ and npm
- AWS CLI configured with appropriate credentials
- AWS CDK CLI: `npm install -g aws-cdk`
- TypeScript: `npm install -g typescript`

## Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd cdk-workshop
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Build the project:**
   ```bash
   npm run build
   ```

## Deployment

### Bootstrap CDK (First-time only)

If this is your first time deploying CDK applications in your AWS account/region, bootstrap CDK:

```bash
cdk bootstrap
```

### Deploy the Application Stack

Deploy the main application stack:

```bash
cdk deploy CdkWorkshopStack
```

### Deploy the Pipeline Stack

Deploy the CI/CD pipeline stack:

```bash
cdk deploy WorkshopPipelineStack
```

### Deploy All Stacks

Deploy all stacks at once:

```bash
cdk deploy --all
```

After deployment, the CLI will output the API Gateway endpoint URLs. Save these for accessing the application.

## Usage

### HitCounter API

![HitCounter construct architecture](assets/HitCounter.png)

The `HitCounter` is a custom CDK construct that wraps a Lambda function and tracks URL hits. It deploys an AWS Lambda function and an Amazon DynamoDB table to monitor request counts.

#### Access via Browser

1. **Open the API Gateway URL** in any web browser:
   - [https://5ps9i1r88d.execute-api.eu-central-1.amazonaws.com/prod/](https://5ps9i1r88d.execute-api.eu-central-1.amazonaws.com/prod/)

2. **What you'll see:**
   - The response: `Hello, CDK! You've hit /`
   - This confirms the API was successfully accessed
   - The hit counter has incremented for this path

3. **Try different paths:**
   - [https://5ps9i1r88d.execute-api.eu-central-1.amazonaws.com/prod/hello](https://5ps9i1r88d.execute-api.eu-central-1.amazonaws.com/prod/hello)
   - [https://5ps9i1r88d.execute-api.eu-central-1.amazonaws.com/prod/test](https://5ps9i1r88d.execute-api.eu-central-1.amazonaws.com/prod/test)
   - [https://5ps9i1r88d.execute-api.eu-central-1.amazonaws.com/prod/any-path](https://5ps9i1r88d.execute-api.eu-central-1.amazonaws.com/prod/any-path)
   
   Each path returns: `Hello, CDK! You've hit /path-name`

#### API Response Format

The API returns a simple text response:

```
Hello, CDK! You've hit /path-name
```

- **Status Code**: 200 (Success)
- **Content-Type**: text/plain
- **Body**: Greeting message with the path that was accessed

#### Using curl or HTTP Clients

```bash
# Basic request
curl https://5ps9i1r88d.execute-api.eu-central-1.amazonaws.com/prod/

# Request with specific path
curl https://5ps9i1r88d.execute-api.eu-central-1.amazonaws.com/prod/hello

# With verbose output
curl -v https://5ps9i1r88d.execute-api.eu-central-1.amazonaws.com/prod/test
```

**Example Response:**
```
HTTP/2 200 OK
content-type: text/plain

Hello, CDK! You've hit /
```

### Hit Counter Dashboard (TableViewer)

![TableViewer dashboard interface](assets/TableViewer.png)

#### Access via Browser

1. **Open the TableViewer URL** in any web browser:
   - [https://xtg2c9vp4b.execute-api.eu-central-1.amazonaws.com/prod/](https://xtg2c9vp4b.execute-api.eu-central-1.amazonaws.com/prod/)

2. **What you'll see:**

   ![Hello Hits dashboard showing path statistics](assets/HELLO%20HITS.png)

   - A web page titled "Hello Hits"
   - A table displaying all API paths that have been accessed
   - For each path:
     - **Path**: The API endpoint that was hit (e.g., `/`, `/hello`, `/test`)
     - **Hits**: The number of times that path was accessed

3. **How it works:**
   - Every time you access the API Gateway endpoint, the hit counter increments
   - The dashboard reads from DynamoDB and displays the counts in real-time
   - Refresh the dashboard page to see updated counts

#### Dashboard Features

- **Real-time Statistics**: Shows current hit counts from DynamoDB
- **Path Tracking**: Displays all unique paths that have been accessed
- **Hit Counts**: Shows how many times each path was hit

## Testing

This project demonstrates testing AWS CDK constructs using the CDK assertions library.

### Test Types

- **Fine-Grained Assertions**: Validates that infrastructure code correctly creates expected AWS resources with proper configurations
- **Test-Driven Development (TDD)**: Demonstrates how TDD principles apply to infrastructure code
- **Validation Testing**: Tests input validation logic to ensure constructs are used correctly and safely

### Run Unit Tests

```bash
npm run test
```

## CI/CD Pipeline

The project includes a Continuous Deployment (CD) pipeline using CDK Pipelines.

### Pipeline Stages

The pipeline consists of 5 stages:

1. **Source**: Downloads source code from S3
2. **Build**: Runs `npm ci`, `npm run build`, `cdk synth`
3. **UpdatePipeline**: Updates pipeline definition if changed
4. **Assets**: Publishes CDK assets (Lambda code) to S3
5. **Deploy**: Deploys the application stack

The pipeline triggers automatically when the source zip archive is updated in S3.

## Useful Commands

| Command | Description |
|---------|-------------|
| `npm run build` | Compile TypeScript to JavaScript |
| `npm run watch` | Watch for changes and compile |
| `npm run test` | Run Jest unit tests |
| `cdk deploy` | Deploy stack to your default AWS account/region |
| `cdk diff` | Compare deployed stack with current state |
| `cdk synth` | Emit the synthesized CloudFormation template |
| `cdk destroy` | Destroy deployed stacks |

## Cleanup

To avoid incurring future charges, destroy the deployed resources:

### Destroy Application Stack

```bash
cdk destroy CdkWorkshopStack
```

### Destroy Pipeline Stack

```bash
cdk destroy WorkshopPipelineStack
```

### Destroy All Stacks

```bash
cdk destroy --all
```

> **Note**: Some resources like S3 buckets with content may require manual deletion. Check the AWS Console for any remaining resources.

## Troubleshooting

### Common Issues

**CDK Bootstrap Error**
```
Error: This stack uses assets, so the toolkit stack must be deployed
```
Solution: Run `cdk bootstrap` before deploying.

**Permission Denied**
```
Error: User is not authorized to perform: cloudformation:CreateStack
```
Solution: Ensure your AWS CLI credentials have sufficient IAM permissions.

**Stack Already Exists**
```
Error: Stack [StackName] already exists
```
Solution: Use `cdk deploy` to update the existing stack, or `cdk destroy` first to remove it.

## License

This project is part of the [AWS CDK Workshop](https://cdkworkshop.com/).
