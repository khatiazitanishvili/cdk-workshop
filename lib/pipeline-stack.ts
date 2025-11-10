import { Stack, StackProps, RemovalPolicy, CfnOutput } from "aws-cdk-lib";
import { Bucket, BlockPublicAccess } from "aws-cdk-lib/aws-s3";
import { Construct } from "constructs";

export class WorkshopPipelineStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    // Creates an S3 bucket for git remote
    const gitBucket = new Bucket(this, "GitBucket", {
      bucketName: `workshop-git-${this.account}-${this.region}`,
      versioned: true,
      blockPublicAccess: BlockPublicAccess.BLOCK_ALL,
      removalPolicy: RemovalPolicy.DESTROY, // For workshop cleanup - use RETAIN in production
      autoDeleteObjects: true,
    });

    // Output the bucket name for easy reference
    new CfnOutput(this, "GitBucketName", {
      value: gitBucket.bucketName,
      description: "S3 bucket name for git remote",
    });

    // Pipeline code goes here
  }
}