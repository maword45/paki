import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    // TODO: FcmModule (firebase-admin push), SmsModule (Africa's Talking)
    // TODO: InAppModule (store in Redis + DB), RabbitMQConsumerModule
  ],
})
export class AppModule {}
