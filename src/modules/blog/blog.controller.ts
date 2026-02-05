import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { BlogService } from './blog.service.js';
import { CreateBlogDto } from './dto/create-blog.dto.js';
import { UpdateBlogDto } from './dto/update-blog.dto.js';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard.js';
import { CurrentUser } from '@common/decorators/current-user.decorator.js';

@Controller('blogs')
export class BlogController {
  constructor(private readonly blogService: BlogService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createBlogDto: CreateBlogDto,
    @CurrentUser('userId') userId: string,
  ): Promise<any> {
    return this.blogService.create(createBlogDto, userId);
  }

  @Get()
  async findAll(@Query('published') published?: string): Promise<any[]> {
    const isPublished =
      published === 'true' ? true : published === 'false' ? false : undefined;
    return this.blogService.findAll(isPublished);
  }

  @Get('author/:authorId')
  async findByAuthor(
    @Param('authorId', ParseUUIDPipe) authorId: string,
  ): Promise<any[]> {
    return this.blogService.findByAuthor(authorId);
  }

  @Get('slug/:slug')
  async findBySlug(@Param('slug') slug: string): Promise<any> {
    return this.blogService.findBySlug(slug);
  }

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<any> {
    return this.blogService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateBlogDto: UpdateBlogDto,
    @CurrentUser('userId') userId: string,
  ): Promise<any> {
    return this.blogService.update(id, updateBlogDto, userId);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('userId') userId: string,
  ): Promise<void> {
    return this.blogService.remove(id, userId);
  }
}
