import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    // Rate limiting: 100 requests per 60s per IP
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
    // TODO: ProxyModule, WebSocketGatewayModule, JwtAuthModule
  ],
})
export class AppModule {}
