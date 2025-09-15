import { BootstraplessSynthesizer, Stack, StackProps, Duration, aws_ec2 as ec2, aws_ecs as ecs, aws_ecs_patterns as ecs_patterns, aws_iam as iam, aws_elasticloadbalancingv2 as elbv2 } from 'aws-cdk-lib';
import { Construct } from 'constructs';
export class ApiStudentsCdkTsStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, {
      ...props,
      synthesizer: new BootstraplessSynthesizer({
        deployRoleArn: 'arn:aws:iam::460812174285:role/LabRole',
        cloudFormationExecutionRoleArn: 'arn:aws:iam::460812174285:role/LabRole',
      }),
    });

    
    const vpc = ec2.Vpc.fromLookup(this, 'Vpc', { isDefault: true });

    
    const cluster = new ecs.Cluster(this, 'Cluster', { vpc });

    const labRole = iam.Role.fromRoleArn(
      this,
      'LabRole',
      `arn:aws:iam::${Stack.of(this).account}:role/LabRole`,
      { mutable: false },
    );

    
    const svc = new ecs_patterns.NetworkLoadBalancedFargateService(this, 'ApiServiceNlb', {
      cluster,
      cpu: 512,
      memoryLimitMiB: 1024,
      desiredCount: 1,
      publicLoadBalancer: true,   // NLB en subredes públicas
      listenerPort: 80,           // Expuesto al público en 80
      // CLAVE: tareas en SUBRED PÚBLICA + IP pública
      assignPublicIp: true,
      taskSubnets: { subnetType: ec2.SubnetType.PUBLIC },

      taskImageOptions: {
        image: ecs.ContainerImage.fromRegistry(
          process.env.ECR_URI ?? '460812174285.dkr.ecr.us-east-1.amazonaws.com/api-students:latest'
        ),
        containerPort: 8000,
        executionRole: labRole,
        taskRole: labRole,
        logDriver: ecs.LogDrivers.awsLogs({ streamPrefix: 'web' }),
      },

      healthCheckGracePeriod: Duration.seconds(60),
    });

   
    svc.targetGroup.configureHealthCheck({
      protocol: elbv2.Protocol.TCP,
      port: '8000',
      interval: Duration.seconds(15),
      timeout: Duration.seconds(10),
      healthyThresholdCount: 2,
      unhealthyThresholdCount: 3,
    });
  }
}
