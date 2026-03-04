"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_module_1 = require("./core/prisma/prisma.module");
const logger_module_1 = require("./core/logging/logger.module");
const queue_module_1 = require("./core/queue/queue.module");
const projects_module_1 = require("./features/projects/projects.module");
const api_keys_module_1 = require("./features/api-keys/api-keys.module");
const tasks_module_1 = require("./features/tasks/tasks.module");
const websocket_module_1 = require("./features/websocket/websocket.module");
const worktrees_module_1 = require("./features/worktrees/worktrees.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
            }),
            prisma_module_1.PrismaModule,
            logger_module_1.LoggerModule,
            queue_module_1.QueueModule,
            projects_module_1.ProjectsModule,
            api_keys_module_1.ApiKeysModule,
            tasks_module_1.TasksModule,
            websocket_module_1.WebsocketModule,
            worktrees_module_1.WorktreesModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map