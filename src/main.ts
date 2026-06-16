import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import * as dotenv from 'dotenv';
import { UsersService } from './users/users.service';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { LoggingMiddleware } from './common/middleware/logging.middleware';
import { AuthMiddleware } from './common/middleware/auth.middleware';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

dotenv.config();

async function bootstrap() {
  // 创建 NestJS 应用实例
  const app = await NestFactory.create(AppModule);
  
  // 全局管道：启用请求数据验证（DTO 验证）
  // 自动验证传入的请求数据是否符合 DTO 定义
  app.useGlobalPipes(new ValidationPipe());
  
  // 全局异常过滤器：统一处理所有未捕获的异常
  // 将异常转换为统一的响应格式，避免直接暴露内部错误
  app.useGlobalFilters(new AllExceptionsFilter());
  
  // 启用 CORS：允许前端跨域请求
  // 配置后前端可以直接从不同域名访问 API
  app.enableCors();

  // 全局中间件：请求日志记录
  // 记录每个请求的详细信息（URL、方法、时间等）
  app.use(new LoggingMiddleware().use);
  
  // 全局中间件：JWT 认证验证
  // 验证请求头中的 JWT token，确保用户已登录
  app.use(new AuthMiddleware().use);

  // Swagger API 文档配置
  // 构建 API 文档的基础配置
  const config = new DocumentBuilder()
    .setTitle('BMP Backend API')           // API 文档标题
    .setDescription('全业务审批系统API文档') // API 文档描述
    .setVersion('1.0')                     // API 版本号
    .addBearerAuth()                       // 添加 JWT Bearer 认证支持
    .build();

  // 生成 Swagger 文档
  // 将所有路由和 DTO 生成可交互的 API 文档
  const document = SwaggerModule.createDocument(app, config);
  // 在 /api 路径下提供 Swagger UI
  SwaggerModule.setup('api', app, document);

  // 获取用户服务实例
  // 用于初始化管理员账号
  const usersService = app.get(UsersService);
  // 初始化管理员账号（如不存在则创建）
  await usersService.initializeAdmin();
  
  // 启动服务器
  // 监听配置的端口（默认 3000）
  await app.listen(process.env.PORT || 3000);
}
bootstrap();