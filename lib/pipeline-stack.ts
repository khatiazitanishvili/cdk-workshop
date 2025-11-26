import { Stack, StackProps, RemovalPolicy, CfnOutput } from "aws-cdk-lib";
import { Bucket, BlockPublicAccess } from "aws-cdk-lib/aws-s3";
import { CodeBuildStep, CodePipeline, CodePipelineSource } from "aws-cdk-lib/pipelines";
import { Construct } from "constructs";

export class WorkshopPipelineStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    // Creates an S3 bucket for git remote
    const gitBucket = new Bucket(this, "GitBucket", {
      bucketName: `workshop-git-${this.account}-${this.region}`,
      versioned: true,
      blockPublicAccess: BlockPublicAccess.BLOCK_ALL,
      removalPolicy: RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    // Output the bucket name for easy reference
    new CfnOutput(this, "GitBucketName", {
      value: gitBucket.bucketName,
      description: "S3 bucket name for git remote",
    });

    // Create pipeline with S3 source
    const pipeline = new CodePipeline(this, "Pipeline", {
      pipelineName: "WorkshopPipeline",
      synth: new CodeBuildStep("SynthStep", {
        input: CodePipelineSource.s3(gitBucket, "workshop-repo/refs/heads/main/repo.zip"),
        commands: [
          "npm ci", 
          "npm run build", 
          "npx cdk synth"
        ],
      }),
    });
  }
}