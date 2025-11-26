import { Stack, StackProps, RemovalPolicy, CfnOutput } from "aws-cdk-lib";
import { Bucket, BlockPublicAccess } from "aws-cdk-lib/aws-s3";
import { CodeBuildStep, CodePipeline, CodePipelineSource } from "aws-cdk-lib/pipelines";
import { Construct } from "constructs";


export class WorkshopPipelineStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    // Creates an S3 bucket for git remote
    const gitBucket = new Bucket(this, "GitBucket", {
      // 1. Bucket Name: S3 names must be globally unique (across all AWS users).
      // We append your Account ID and Region (eu-central-1) to ensure no conflicts.
      bucketName: `workshop-git-${this.account}-${this.region}`,

      // 2. Versioning: CRITICAL for Pipelines.
      // CodePipeline uses the "Version ID" of the object to know if the code changed.
      // Without this, the pipeline won't trigger on updates.
      versioned: true,

      // 3. Security: We strictly block public internet access.
      // Only your IAM user (via CLI) and the Pipeline will access this.
      blockPublicAccess: BlockPublicAccess.BLOCK_ALL,

      // 4. Cleanup Strategy (Workshop Only):
      // DESTROY means "if I delete this stack, delete the bucket too."
      // autoDeleteObjects ensures the bucket is emptied before deletion.
      // IN PRODUCTION: You would use RemovalPolicy.RETAIN to prevent accidental data loss.
      removalPolicy: RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    // 5. Output: This prints the bucket name to your terminal after deployment.
    // We need this name to configure your local git client in the next steps.
    new CfnOutput(this, "GitBucketName", {
      value: gitBucket.bucketName,
      description: "S3 bucket name for git remote",
    });

    // Create pipeline with S3 source
    const pipeline = new CodePipeline(this, "Pipeline", {
      pipelineName: "WorkshopPipeline",
      synth: new CodeBuildStep("SynthStep", {
        input: CodePipelineSource.s3(gitBucket, "workshop-repo/refs/heads/main/repo.zip"),
        commands: ["npm ci", "npm run build", "npx cdk synth"],
      }),
    });
  }
}