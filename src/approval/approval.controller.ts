import { Controller, Get, Query, Param, UseGuards, Request, Put, Delete, Body } from '@nestjs/common';
import { ApprovalService } from './approval.service';
import { QueryApprovalDto } from './dto/query-approval.dto';
import { ApprovalActionDto } from './dto/approval-action.dto';
import { AuthGuard } from '@nestjs/passport';
import { ApplicationType } from './approval.entity';

@Controller('approval')
@UseGuards(AuthGuard('jwt'))
export class ApprovalController {
  constructor(private approvalService: ApprovalService) {}

  @Get('list')
  async findAll(@Query() query: QueryApprovalDto, @Request() req) {
    return this.approvalService.findAll(req.user.userId, req.user.role, query);
  }

  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @Request() req,
  ) {
    return this.approvalService.findById(id, req.user.userId, req.user.role);
  }

  @Put(':id/approve')
  async approve(
    @Param('id') id: string,
    @Body() approvalActionDto: ApprovalActionDto,
    @Request() req,
  ) {
    return this.approvalService.approve(id, req.user.userId, req.user.role, approvalActionDto.comment);
  }

  @Put(':id/reject')
  async reject(
    @Param('id') id: string,
    @Body() approvalActionDto: ApprovalActionDto,
    @Request() req,
  ) {
    return this.approvalService.reject(id, req.user.userId, req.user.role, approvalActionDto.comment);
  }

  @Delete(':id/cancel')
  async cancel(
    @Param('id') id: string,
    @Request() req,
  ) {
    return this.approvalService.cancel(id, req.user.userId);
  }
}