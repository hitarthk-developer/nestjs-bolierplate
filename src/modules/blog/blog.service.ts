import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '@database/prisma.service.js';
import { CreateBlogDto } from './dto/create-blog.dto.js';
import { UpdateBlogDto } from './dto/update-blog.dto.js';

@Injectable()
export class BlogService {
  private readonly logger = new Logger(BlogService.name);

  constructor(private prismaService: PrismaService) {}

  /**
   * Create a new blog blog
   */
  async create(createBlogDto: CreateBlogDto, authorId: string): Promise<any> {
    const { title, content, slug, published } = createBlogDto;

    // Generate slug if not provided
    const blogSlug = slug || this.generateSlug(title);

    // Check if slug already exists
    const existingBlog = await this.prismaService.blog.findUnique({
      where: { slug: blogSlug },
    });

    if (existingBlog) {
      throw new ConflictException('A blog with this slug already exists');
    }

    // Create blog
    const blog = await this.prismaService.blog.create({
      data: {
        title,
        content,
        slug: blogSlug,
        published: published || false,
        publishedAt: published ? new Date() : null,
        authorId,
      },
      include: {
        author: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    this.logger.log(`Blog created: ${blog.title} by ${authorId}`);
    return blog;
  }

  /**
   * Get all blog blogs
   */
  async findAll(published?: boolean): Promise<any[]> {
    const where = published !== undefined ? { published } : {};

    return this.prismaService.blog.findMany({
      where,
      include: {
        author: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  /**
   * Get blog by ID
   */
  async findOne(id: string): Promise<any> {
    const blog = await this.prismaService.blog.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!blog) {
      throw new NotFoundException(`Blog with ID ${id} not found`);
    }

    return blog;
  }

  /**
   * Get blog by slug
   */
  async findBySlug(slug: string): Promise<any> {
    const blog = await this.prismaService.blog.findUnique({
      where: { slug },
      include: {
        author: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!blog) {
      throw new NotFoundException(`Blog with slug '${slug}' not found`);
    }

    return blog;
  }

  /**
   * Update blog
   */
  async update(
    id: string,
    updateBlogDto: UpdateBlogDto,
    userId: string,
  ): Promise<any> {
    // Check if blog exists
    const blog = await this.findOne(id);

    // Check if user is the author
    if (blog.authorId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to update this blog',
      );
    }

    // If slug is being updated, check for conflicts
    if (updateBlogDto.slug && updateBlogDto.slug !== blog.slug) {
      const existingBlog = await this.prismaService.blog.findUnique({
        where: { slug: updateBlogDto.slug },
      });

      if (existingBlog) {
        throw new ConflictException('A blog with this slug already exists');
      }
    }

    // Update published date if publishing for the first time
    const updateData: any = { ...updateBlogDto };
    if (updateBlogDto.published && !blog.published) {
      updateData.publishedAt = new Date();
    }

    // Update blog
    const updatedBlog = await this.prismaService.blog.update({
      where: { id },
      data: updateData,
      include: {
        author: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    this.logger.log(`Blog updated: ${updatedBlog.title}`);
    return updatedBlog;
  }

  /**
   * Delete blog
   */
  async remove(id: string, userId: string): Promise<void> {
    // Check if blog exists
    const blog = await this.findOne(id);

    // Check if user is the author
    if (blog.authorId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to delete this blog',
      );
    }

    await this.prismaService.blog.delete({
      where: { id },
    });

    this.logger.log(`Blog deleted: ${id}`);
  }

  /**
   * Get blogs by author
   */
  async findByAuthor(authorId: string): Promise<any[]> {
    return this.prismaService.blog.findMany({
      where: { authorId },
      include: {
        author: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  /**
   * Generate slug from title
   */
  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .substring(0, 255);
  }
}
