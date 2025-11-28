import { Stack, StackProps, RemovalPolicy, Aspects, IAspect, CfnResource } from "aws-cdk-lib";
import { Bucket, BlockPublicAccess } from "aws-cdk-lib/aws-s3";
import { CodeBuildStep, CodePipeline, CodePipelineSource } from "aws-cdk-lib/pipelines";
import { PipelineType, Variable, CfnPipeline } from "aws-cdk-lib/aws-codepipeline";
import { Construct, IConstruct } from "constructs";
import { WorkshopPipelineStage } from "./pipeline-stage";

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

    // Define pipeline variables
    const environmentVariable = new Variable({
      variableName: 'ENVIRONMENT',
      description: 'Deployment environment',
      defaultValue: 'dev',
    });

    const versionVariable = new Variable({
      variableName: 'VERSION',
      description: 'Application version',
      defaultValue: '1.0.0',
    });

    // Create pipeline with S3 source
    const pipeline = new CodePipeline(this, "Pipeline", {
      pipelineName: "WorkshopPipeline",
      pipelineType: PipelineType.V2,
      synth: new CodeBuildStep("SynthStep", {
        input: CodePipelineSource.s3(gitBucket, "workshop-repository/refs/heads/main/repo.zip"),
        commands: [
          "npm ci", 
          "npm run build", 
          "npx cdk synth CdkWorkshopPipelineStack"
        ],
      }),
    });

    // Add deployment stage first (this helps ensure the pipeline is created)
    const deploy = new WorkshopPipelineStage(this, "Deploy");
    const deployStage = pipeline.addStage(deploy);

    // Use Aspects to add variables to the underlying Pipeline CloudFormation resource
    // This runs during synthesis, after the pipeline is fully constructed
    Aspects.of(this).add(new class implements IAspect {
      visit(node: IConstruct): void {
        // Find the CfnPipeline resource
        if (node instanceof CfnPipeline) {
          node.addPropertyOverride('Variables', [
            {
              Name: 'ENVIRONMENT',
              Description: 'Deployment environment',
              DefaultValue: 'dev',
            },
            {
              Name: 'VERSION',
              Description: 'Application version',
              DefaultValue: '1.0.0',
            },
          ]);
        }
      }
    }());
  } 
}