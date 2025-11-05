import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';

import { AbstractController } from 'src/common/controller/abstract.controller';
import { JwtAuthGuard } from 'src/user/auth/guards/jwt-auth.guard';
import { AdminGuard } from 'src/user/auth/guards/admin.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import type { DecodedTokenData } from 'src/user/auth/types/jwt';
import { SuccessResponse } from 'src/common/types/success-response';
import { transformToDto } from 'src/common/utils/transform-to-dto.utils';
import { Episode } from 'src/database/entities/cards/episode.entity';
import { EpisodeService } from '../services/episode.service';
import { EpisodeResponseDto } from '../dto/episode/episode-response.dto';
import { CreateEpisodeDto, UpdateEpisodeDto } from '../dto/episode/episode.dto';

@Controller('episodes')
export class EpisodeController extends AbstractController<
  Episode,
  EpisodeService,
  EpisodeResponseDto
> {
  constructor(episodeService: EpisodeService) {
    super(episodeService, EpisodeResponseDto, 'Episode');
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post()
  public async create(
    @Body() dto: CreateEpisodeDto,
    @CurrentUser() tokenData: DecodedTokenData,
  ): Promise<SuccessResponse<EpisodeResponseDto>> {
    const newEpisode = await this.service.createEpisode(dto);

    return {
      message: `${this.entityName} created successfully`,
      data: transformToDto(this.responseDtoClass, newEpisode, tokenData.role),
    };
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Patch(':id')
  public async update(
    @Param('id') id: number,
    @Body() dto: UpdateEpisodeDto,
    @CurrentUser() currentUser: DecodedTokenData,
  ): Promise<SuccessResponse<EpisodeResponseDto>> {
    const updated = await this.service.updateEpisode(id, dto);

    return {
      message: `${this.entityName} updated successfully`,
      data: transformToDto(this.responseDtoClass, updated, currentUser.role),
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id/cards')
  public async getCards(
    @Param('id') id: number,
    @CurrentUser() currentUser: DecodedTokenData,
  ): Promise<SuccessResponse<EpisodeResponseDto>> {
    const episodeWithCards = await this.service.getEpisodeWithCards(id);

    return {
      message: `${this.entityName} with Cards fetched successfully`,
      data: transformToDto(
        this.responseDtoClass,
        episodeWithCards,
        currentUser.role,
      ),
    };
  }
}
