import { Body, Controller, Post, UseGuards } from '@nestjs/common';

import { PaymentService } from '../services/payment.service';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { CreatePaymentDto } from '../dto/create-payment.dto';
import type { DecodedTokenData } from 'src/user/auth/types/jwt';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { SuccessResponse } from 'src/common/types/success-response';
import { PaymentResponseDto } from '../dto/payment-response.dto';
import { transformToDto } from 'src/common/utils/transform-to-dto.utils';

@Controller('payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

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

  //TODO: ADD ROUTES FOR INFO
}
