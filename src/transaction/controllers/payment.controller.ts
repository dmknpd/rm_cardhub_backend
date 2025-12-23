import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';

import { PaymentService } from '../services/payment.service';
import { JwtAuthGuard } from 'src/user/auth/guards/jwt-auth.guard';
import { CreatePaymentDto } from '../dto/create-payment.dto';
import type { DecodedTokenData } from 'src/user/auth/types/jwt';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { SuccessResponse } from 'src/common/types/success-response';
import { PaymentResponseDto } from '../dto/payment-response.dto';
import { transformToDto } from 'src/common/utils/transform-to-dto.utils';
import type {
  PaypalWebhookBody,
  PaypalWebhookHeaders,
} from '../paypal/types/paypal.types';

@Controller('payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @UseGuards(JwtAuthGuard)
  @Get(':reference')
  public async getPaymentByReference(
    @Param('reference') reference: string,
    @CurrentUser() currentUser: DecodedTokenData,
  ): Promise<SuccessResponse<PaymentResponseDto>> {
    const payment = await this.paymentService.getByReference(reference);

    return {
      message: `Payment fetched successfully`,
      data: transformToDto(PaymentResponseDto, payment, currentUser.role),
    };
  }

  // --- STRIPE ---
  @UseGuards(JwtAuthGuard)
  @Post('stripe')
  public async createStripePayment(
    @CurrentUser() currentUser: DecodedTokenData,
    @Body() dto: CreatePaymentDto,
  ): Promise<SuccessResponse<PaymentResponseDto>> {
    const payment = await this.paymentService.createStripePayment(
      dto.quantity,
      currentUser.userId,
    );

    return {
      message: `Stripe Payment created successfully`,
      data: transformToDto(PaymentResponseDto, payment, currentUser.role),
    };
  }

  @Post('stripe/webhook')
  public async handleStripeWebhook(
    @Req() req: RawBodyRequest<Request> & { body: Buffer },
    @Headers('stripe-signature') signature: string,
  ): Promise<{ received: boolean }> {
    await this.paymentService.handleStripeWebhook(req.body, signature);

    return { received: true };
  }

  // --- PAYPAL ---
  @UseGuards(JwtAuthGuard)
  @Post('paypal')
  public async createPaypalPayment(
    @CurrentUser() currentUser: DecodedTokenData,
    @Body() dto: CreatePaymentDto,
  ): Promise<SuccessResponse<PaymentResponseDto>> {
    const payment = await this.paymentService.createPaypalPayment(
      dto.quantity,
      currentUser.userId,
    );

    return {
      message: `Paypal Payment created successfully`,
      data: transformToDto(PaymentResponseDto, payment, currentUser.role),
    };
  }

  @Post('paypal/webhook')
  public async handlePaypalWebhook(
    @Body() body: PaypalWebhookBody,
    @Headers() headers: PaypalWebhookHeaders,
  ): Promise<{ received: boolean }> {
    await this.paymentService.handlePaypalWebhook(body, headers);

    return { received: true };
  }

  //TODO: ADD ROUTES FOR INFO
}
