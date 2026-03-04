import { Injectable, NotFoundException, Logger, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../core/prisma/prisma.service';
import { CreateProjectDto, UpdateProjectDto } from './projects.dto';
import { Project } from '@prisma/client';
import { WebsocketGateway } from '../websocket/websocket.gateway';

@Injectable()
export class ProjectsService {
  private readonly logger = new Logger(ProjectsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly websocketGateway: WebsocketGateway,
  ) {}

  async create(createProjectDto: CreateProjectDto): Promise<Project> {
    try {
      // Validate path exists
      await this.validatePath(createProjectDto.path);

      // Check if path already exists
      const existingProject = await this.prisma.project.findUnique({
        where: { path: createProjectDto.path },
      });

      if (existingProject) {
        throw new ConflictException(`Project with path "${createProjectDto.path}" already exists`);
      }

      const project = await this.prisma.project.create({
        data: {
          name: createProjectDto.name,
          path: createProjectDto.path,
          gitUrl: createProjectDto.gitUrl,
          concurrency: createProjectDto.concurrency ?? 2,
        },
      });

      this.logger.log(`Project created with ID: ${project.id}`);
      return project;
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      this.logger.error(`Failed to create project: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findAll(): Promise<Project[]> {
    try {
      return await this.prisma.project.findMany({
        orderBy: { createdAt: 'desc' },
      });
    } catch (error) {
      this.logger.error(`Failed to fetch projects: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findOne(id: string): Promise<Project> {
    try {
      const project = await this.prisma.project.findUnique({
        where: { id },
      });

      if (!project) {
        throw new NotFoundException(`Project with ID "${id}" not found`);
      }

      return project;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Failed to fetch project: ${error.message}`, error.stack);
      throw error;
    }
  }

  async update(id: string, updateProjectDto: UpdateProjectDto): Promise<Project> {
    try {
      // Check if project exists
      await this.findOne(id);

      // Validate path if provided
      if (updateProjectDto.path) {
        await this.validatePath(updateProjectDto.path);
      }

      // Check if new path already exists (if updating path)
      if (updateProjectDto.path) {
        const existingProject = await this.prisma.project.findUnique({
          where: { path: updateProjectDto.path },
        });

        if (existingProject && existingProject.id !== id) {
          throw new ConflictException(`Project with path "${updateProjectDto.path}" already exists`);
        }
      }

      const project = await this.prisma.project.update({
        where: { id },
        data: updateProjectDto,
      });

      this.logger.log(`Project updated: ${id}`);
      return project;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ConflictException) {
        throw error;
      }
      this.logger.error(`Failed to update project: ${error.message}`, error.stack);
      throw error;
    }
  }

  async remove(id: string): Promise<Project> {
    try {
      // Check if project exists
      await this.findOne(id);

      const project = await this.prisma.project.delete({
        where: { id },
      });

      this.logger.log(`Project deleted: ${id}`);
      return project;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Failed to delete project: ${error.message}`, error.stack);
      throw error;
    }
  }

  private async validatePath(path: string): Promise<void> {
    const fs = await import('fs/promises');

    try {
      // Check if path exists
      await fs.access(path);

      // Verify it's a directory
      const stats = await fs.stat(path);
      if (!stats.isDirectory()) {
        throw new ConflictException(`Path "${path}" is not a directory`);
      }
    } catch (error) {
      if (error.code === 'ENOENT') {
        throw new NotFoundException(`Path "${path}" does not exist`);
      }
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new ConflictException(`Invalid path "${path}": ${error.message}`);
    }
  }
}
