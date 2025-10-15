import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CardService } from '../services/card.service';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { SuccessResponse } from 'src/common/types/success-response';
import { CardResponseDto } from '../dto/card-response.dto';
import { transformToDto } from 'src/common/utils/transform-to-dto.utils';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { UserRole } from 'src/database/entities/users/user.entity';
import { CreateCardDto } from '../dto/card.dto';
import { AdminGuard } from 'src/common/guards/admin.guard';

@Controller('cards')
export class CardController {
  constructor(private cardService: CardService) {}

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post()
  public async createCard(
    @Body() dto: CreateCardDto,
    @CurrentUser('userId') userId: number,
    @CurrentUser('role') role: UserRole,
  ): Promise<SuccessResponse<CardResponseDto>> {
    const newCard = await this.cardService.createCard(dto, userId);

    return {
      message: 'Card created successfully',
      data: transformToDto(CardResponseDto, newCard, role),
    };
  }

  //TODO: pagination
  @UseGuards(JwtAuthGuard)
  @Get()
  public async getAllCards(
    @CurrentUser('role') role: UserRole,
  ): Promise<SuccessResponse<CardResponseDto>> {
    const cards = await this.cardService.getAll();

    return {
      message: 'Cards fetched successfully',
      data: transformToDto(CardResponseDto, cards, role),
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  public async getCard(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('role') role: UserRole,
  ): Promise<SuccessResponse<CardResponseDto>> {
    const card = await this.cardService.getById(id);

    return {
      message: 'Card fetched successfully',
      data: transformToDto(CardResponseDto, card, role),
    };
  }

  //TODO: add relations
  @UseGuards(JwtAuthGuard)
  @Get(':id')
  public async getCardDetails(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('role') role: UserRole,
  ): Promise<SuccessResponse<CardResponseDto>> {
    const card = await this.cardService.getById(id);

    return {
      message: 'Card details fetched successfully',
      data: transformToDto(CardResponseDto, card, role),
    };
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post(':id')
  public async updateCard(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateCardDto,
    @CurrentUser('role') role: UserRole,
  ): Promise<SuccessResponse<CardResponseDto>> {
    const newCard = await this.cardService.update(id, dto);

    return {
      message: 'Card updated successfully',
      data: transformToDto(CardResponseDto, newCard, role),
    };
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Delete(':id')
  public async deleteCard(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<SuccessResponse> {
    await this.cardService.deleteById(id);

    return {
      message: 'Card deleted successfully',
    };
  }
}
