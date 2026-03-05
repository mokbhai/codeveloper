import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, OnModuleInit, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  SocketEvent,
  TaskUpdatePayload,
  AgentLogPayload,
  TaskStageChangedPayload,
  TaskProgressPayload,
  TaskCreatedPayload,
  TaskDeletedPayload,
  AgentStatusChangedPayload,
  ProjectEventPayload,
  ConnectedClient,
} from './interfaces';

/**
 * WebSocket Gateway for real-time project and task updates
 *
 * Features:
 * - Project-specific rooms for targeted broadcasts
 * - Client connection tracking
 * - Task lifecycle events
 * - Agent status and logging
 * - Error handling and reconnection support
 */
@WebSocketGateway({
  cors: {
    origin: (origin, callback) => {
      // In development, allow all origins
      if (process.env.NODE_ENV !== 'production') {
        callback(null, true);
        return;
      }

      // In production, check against allowed origins
      const allowedOrigins = process.env.CORS_ORIGINS?.split(',').map((o) => o.trim()) || [];

      if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
  },
  namespace: '/',
  transports: ['websocket', 'polling'],
})
export class WebsocketGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect, OnModuleInit
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(WebsocketGateway.name);
  private readonly connectedClients = new Map<string, ConnectedClient>();

  constructor(private readonly configService: ConfigService) {}

  onModuleInit(): void {
    const corsOrigins = this.configService.get<string | string[]>('websocket.corsOrigins');
    this.logger.log(`WebSocket Gateway initialized with CORS: ${JSON.stringify(corsOrigins)}`);
  }

  afterInit(): void {
    this.logger.log('WebSocket Server initialized');
  }

  /**
   * Handle new client connections
   */
  handleConnection(client: Socket): void {
    this.logger.debug(`Client connected: ${client.id}`);

    // Store client information
    this.connectedClients.set(client.id, {
      id: client.id,
      projectId: null,
      connectedAt: new Date(),
    });

    // Send welcome message
    client.emit(SocketEvent.PROJECT_JOINED, {
      clientId: client.id,
      projectId: '',
      message: 'Connected to CoDeveloper WebSocket',
      timestamp: new Date(),
    } as ProjectEventPayload & { message: string });
  }

  /**
   * Handle client disconnections
   */
  handleDisconnect(client: Socket): void {
    this.logger.debug(`Client disconnected: ${client.id}`);

    const clientInfo = this.connectedClients.get(client.id);

    if (clientInfo?.projectId) {
      // Remove from project room
      client.leave(clientInfo.projectId);
      this.logger.debug(`Client ${client.id} left project ${clientInfo.projectId}`);
    }

    // Remove from connected clients
    this.connectedClients.delete(client.id);
  }

  /**
   * Subscribe to project-specific updates
   */
  @SubscribeMessage(SocketEvent.JOIN_PROJECT)
  handleJoinProject(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { projectId: string }
  ): void {
    const { projectId } = data;

    this.logger.debug(`Client ${client.id} joining project: ${projectId}`);

    // Leave previous project room if any
    const clientInfo = this.connectedClients.get(client.id);
    if (clientInfo?.projectId) {
      client.leave(clientInfo.projectId);
    }

    // Join new project room
    client.join(projectId);

    // Update client info
    this.connectedClients.set(client.id, {
      id: client.id,
      projectId,
      connectedAt: clientInfo?.connectedAt || new Date(),
    });

    // Acknowledge join
    client.emit(SocketEvent.PROJECT_JOINED, {
      projectId,
      clientId: client.id,
      timestamp: new Date(),
    } as ProjectEventPayload);

    this.logger.log(`Client ${client.id} joined project ${projectId}`);
  }

  /**
   * Unsubscribe from project-specific updates
   */
  @SubscribeMessage(SocketEvent.LEAVE_PROJECT)
  handleLeaveProject(@ConnectedSocket() client: Socket): void {
    const clientInfo = this.connectedClients.get(client.id);

    if (clientInfo?.projectId) {
      this.logger.debug(`Client ${client.id} leaving project: ${clientInfo.projectId}`);

      client.leave(clientInfo.projectId);

      // Update client info
      this.connectedClients.set(client.id, {
        id: client.id,
        projectId: null,
        connectedAt: clientInfo.connectedAt,
      });

      // Acknowledge leave
      client.emit(SocketEvent.PROJECT_LEFT, {
        projectId: clientInfo.projectId,
        clientId: client.id,
        timestamp: new Date(),
      } as ProjectEventPayload);

      this.logger.log(`Client ${client.id} left project ${clientInfo.projectId}`);
    }
  }

  /**
   * Broadcast task update to all clients in a project
   */
  broadcastTaskUpdate(payload: TaskUpdatePayload): void {
    this.server.to(payload.projectId).emit(SocketEvent.TASK_UPDATE, {
      event: SocketEvent.TASK_UPDATE,
      data: payload,
      timestamp: new Date(),
    });

    this.logger.debug(
      `Task update broadcasted for task ${payload.taskId} in project ${payload.projectId}`
    );
  }

  /**
   * Broadcast task stage change to all clients in a project
   */
  broadcastTaskStageChanged(payload: TaskStageChangedPayload): void {
    this.server.to(payload.projectId).emit(SocketEvent.TASK_STAGE_CHANGED, {
      event: SocketEvent.TASK_STAGE_CHANGED,
      data: payload,
      timestamp: new Date(),
    });

    this.logger.debug(
      `Task stage changed broadcasted for task ${payload.taskId} in project ${payload.projectId}: ${payload.previousStage} -> ${payload.newStage}`
    );
  }

  /**
   * Broadcast task progress to all clients in a project
   */
  broadcastTaskProgress(payload: TaskProgressPayload): void {
    this.server.to(payload.projectId).emit(SocketEvent.TASK_PROGRESS, {
      event: SocketEvent.TASK_PROGRESS,
      data: payload,
      timestamp: new Date(),
    });

    this.logger.debug(
      `Task progress broadcasted for task ${payload.taskId} in project ${payload.projectId}`
    );
  }

  /**
   * Broadcast agent log to all clients in a project
   */
  broadcastAgentLog(payload: AgentLogPayload): void {
    this.server.to(payload.projectId).emit(SocketEvent.AGENT_LOG, {
      event: SocketEvent.AGENT_LOG,
      data: payload,
      timestamp: new Date(),
    });

    this.logger.debug(
      `Agent log broadcasted for task ${payload.taskId} in project ${payload.projectId}`
    );
  }

  /**
   * Broadcast task created event to all clients in a project
   */
  broadcastTaskCreated(payload: TaskCreatedPayload): void {
    this.server.to(payload.projectId).emit(SocketEvent.TASK_CREATED, {
      event: SocketEvent.TASK_CREATED,
      data: payload,
      timestamp: new Date(),
    });

    this.logger.log(
      `Task created broadcasted: ${payload.taskId} in project ${payload.projectId}`
    );
  }

  /**
   * Broadcast task deleted event to all clients in a project
   */
  broadcastTaskDeleted(payload: TaskDeletedPayload): void {
    this.server.to(payload.projectId).emit(SocketEvent.TASK_DELETED, {
      event: SocketEvent.TASK_DELETED,
      data: payload,
      timestamp: new Date(),
    });

    this.logger.log(
      `Task deleted broadcasted: ${payload.taskId} in project ${payload.projectId}`
    );
  }

  /**
   * Broadcast agent status change to all clients in a project
   */
  broadcastAgentStatusChanged(payload: AgentStatusChangedPayload): void {
    this.server.to(payload.projectId).emit(SocketEvent.AGENT_STATUS_CHANGED, {
      event: SocketEvent.AGENT_STATUS_CHANGED,
      data: payload,
      timestamp: new Date(),
    });

    this.logger.debug(
      `Agent status changed broadcasted for task ${payload.taskId} in project ${payload.projectId}: ${payload.previousStatus} -> ${payload.newStatus}`
    );
  }

  /**
   * Send error message to a specific client
   */
  sendErrorToClient(clientId: string, message: string, code?: string): void {
    const client = this.server.sockets.sockets.get(clientId);
    if (client) {
      client.emit(SocketEvent.ERROR, {
        event: SocketEvent.ERROR,
        data: {
          message,
          code,
          timestamp: new Date(),
        },
      });
    }
  }

  /**
   * Get the number of connected clients
   */
  getConnectedClientsCount(): number {
    return this.connectedClients.size;
  }

  /**
   * Get the number of clients in a specific project room
   */
  getProjectClientsCount(projectId: string): number {
    const room = this.server.sockets.adapter.rooms.get(projectId);
    return room ? room.size : 0;
  }
}
