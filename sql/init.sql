-- =============================================================
-- MetaOrder 数据库初始化脚本
-- 适用：MySQL 8.0+ / 9.x（utf8mb4）
-- 用法：mysql -h127.0.0.1 -uroot -p < init.sql
--     或 docker exec -i mysql mysql -uroot -p'密码' < init.sql
-- 说明：可重复执行（CREATE DATABASE IF NOT EXISTS / CREATE TABLE IF NOT EXISTS
--      / 种子数据用 INSERT IGNORE，重复跑不会报错、不会产生重复数据）
-- =============================================================

CREATE DATABASE IF NOT EXISTS `sys_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
CREATE DATABASE IF NOT EXISTS `log_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
CREATE DATABASE IF NOT EXISTS `erp_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
CREATE DATABASE IF NOT EXISTS `mes_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;

USE `sys_db`;

-- -------------------------------------------------------------
-- 租户
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `sys_tenant` (
  `id`   bigint NOT NULL COMMENT '租户ID',
  `name` varchar(100) NOT NULL DEFAULT '' COMMENT '租户名称',
  `code` varchar(50)  NOT NULL DEFAULT '' COMMENT '租户编码',
  PRIMARY KEY (`id`),
  KEY `idx_tenant_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='租户表';

-- -------------------------------------------------------------
-- 用户
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `sys_user` (
  `id`              bigint      NOT NULL COMMENT '主键（雪花ID）',
  `tenant_id`       bigint      NOT NULL DEFAULT 0 COMMENT '租户ID',
  `user_name`       varchar(64) NOT NULL DEFAULT '' COMMENT '登录账号',
  `password_hash`   varchar(64) NOT NULL DEFAULT '' COMMENT '密码哈希（MD5(password+id) 小写）',
  `company_id`      bigint      NOT NULL DEFAULT 0 COMMENT '公司ID',
  `real_name`       varchar(64) NOT NULL DEFAULT '' COMMENT '真实姓名',
  `mobile`          varchar(32)     NULL COMMENT '手机号',
  `email`           varchar(128)    NULL COMMENT '邮箱',
  `dept_id`         bigint          NULL COMMENT '部门ID',
  `avatar`          varchar(255)    NULL COMMENT '头像',
  `status`          int         NOT NULL DEFAULT 1 COMMENT '状态：0禁用 1启用',
  `last_login_time` datetime        NULL COMMENT '最后登录时间',
  `last_login_ip`   varchar(64)     NULL COMMENT '最后登录IP',
  `created_by`      bigint          NULL COMMENT '创建人',
  `created_time`    datetime    NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_by`      bigint          NULL COMMENT '修改人',
  `updated_time`    datetime    NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '修改时间',
  `is_deleted`      tinyint(1)  NOT NULL DEFAULT 0 COMMENT '是否删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_name` (`user_name`),
  KEY `idx_user_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- -------------------------------------------------------------
-- 角色
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `sys_role` (
  `id`           bigint      NOT NULL COMMENT '主键',
  `tenant_id`    bigint      NOT NULL DEFAULT 0 COMMENT '租户ID',
  `code`         varchar(64) NOT NULL DEFAULT '' COMMENT '角色编码',
  `name`         varchar(64) NOT NULL DEFAULT '' COMMENT '角色名称',
  `data_scope`   int         NOT NULL DEFAULT 3 COMMENT '数据范围：1全部 2本公司及子 3本公司 4本部门 5自定义',
  `remark`       varchar(255)    NULL COMMENT '备注',
  `created_by`   bigint          NULL,
  `created_time` datetime    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by`   bigint          NULL,
  `updated_time` datetime    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `is_deleted`   tinyint(1)  NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_role_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色表';

-- -------------------------------------------------------------
-- 组织
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `sys_org` (
  `id`           bigint      NOT NULL,
  `tenant_id`    bigint      NOT NULL DEFAULT 0,
  `parent_id`    bigint      NOT NULL DEFAULT 0 COMMENT '父级ID',
  `name`         varchar(100) NOT NULL DEFAULT '' COMMENT '组织名称',
  `code`         varchar(64) NOT NULL DEFAULT '' COMMENT '组织编码',
  `sort`         int         NOT NULL DEFAULT 0,
  `created_by`   bigint          NULL,
  `created_time` datetime    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by`   bigint          NULL,
  `updated_time` datetime    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `is_deleted`   tinyint(1)  NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_org_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='组织表';

-- -------------------------------------------------------------
-- 菜单
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `sys_menu` (
  `id`           bigint      NOT NULL,
  `tenant_id`    bigint      NOT NULL DEFAULT 0,
  `parent_id`    bigint      NOT NULL DEFAULT 0 COMMENT '父级ID',
  `name`         varchar(64) NOT NULL DEFAULT '' COMMENT '菜单名称',
  `url`          varchar(255)    NULL COMMENT '菜单URL（前端路由）',
  `icon`         varchar(64)     NULL COMMENT '菜单图标',
  `sort`         int         NOT NULL DEFAULT 0,
  `created_by`   bigint          NULL,
  `created_time` datetime    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by`   bigint          NULL,
  `updated_time` datetime    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `is_deleted`   tinyint(1)  NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_menu_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='菜单表（路由权限）';

-- -------------------------------------------------------------
-- 按钮
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `sys_button` (
  `id`           bigint      NOT NULL,
  `tenant_id`    bigint      NOT NULL DEFAULT 0,
  `menu_id`      bigint      NOT NULL DEFAULT 0 COMMENT '菜单ID',
  `name`         varchar(64) NOT NULL DEFAULT '' COMMENT '按钮名称',
  `code`         varchar(64) NOT NULL DEFAULT '' COMMENT '按钮编码（v-perm 用）',
  `created_by`   bigint          NULL,
  `created_time` datetime    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by`   bigint          NULL,
  `updated_time` datetime    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `is_deleted`   tinyint(1)  NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_button_menu` (`menu_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='按钮表';

-- -------------------------------------------------------------
-- 字典
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `sys_dict_type` (
  `id`           bigint      NOT NULL,
  `tenant_id`    bigint      NOT NULL DEFAULT 0,
  `name`         varchar(64) NOT NULL DEFAULT '' COMMENT '字典名称',
  `code`         varchar(64) NOT NULL DEFAULT '' COMMENT '字典编码',
  `created_by`   bigint          NULL,
  `created_time` datetime    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by`   bigint          NULL,
  `updated_time` datetime    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `is_deleted`   tinyint(1)  NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_dict_type_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='字典类型表';

CREATE TABLE IF NOT EXISTS `sys_dict_item` (
  `id`           bigint      NOT NULL,
  `tenant_id`    bigint      NOT NULL DEFAULT 0,
  `dict_type_id` bigint      NOT NULL DEFAULT 0 COMMENT '字典类型ID',
  `label`        varchar(64) NOT NULL DEFAULT '' COMMENT '显示名称',
  `value`        varchar(64) NOT NULL DEFAULT '' COMMENT '字典值',
  `sort`         int         NOT NULL DEFAULT 0,
  `created_by`   bigint          NULL,
  `created_time` datetime    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by`   bigint          NULL,
  `updated_time` datetime    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `is_deleted`   tinyint(1)  NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_dict_item_type` (`dict_type_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='字典项表';

-- -------------------------------------------------------------
-- WPF 窗口权限
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `sys_wpf_window` (
  `id`           bigint      NOT NULL,
  `tenant_id`    bigint      NOT NULL DEFAULT 0,
  `window_code`  varchar(64) NOT NULL DEFAULT '' COMMENT '窗口编码',
  `window_name`  varchar(64) NOT NULL DEFAULT '' COMMENT '窗口名称',
  `created_by`   bigint          NULL,
  `created_time` datetime    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_by`   bigint          NULL,
  `updated_time` datetime    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `is_deleted`   tinyint(1)  NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_wpf_window_code` (`window_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='WPF窗口表';

-- -------------------------------------------------------------
-- API 资源（启动时由 AppInitializer 自动扫描写入，这里只建表）
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `sys_api_resource` (
  `id`             bigint      NOT NULL,
  `tenant_id`      bigint      NOT NULL DEFAULT 0,
  `route_pattern`  varchar(255) NOT NULL DEFAULT '' COMMENT '路由模式',
  `http_method`    varchar(16) NOT NULL DEFAULT '*' COMMENT '请求方式',
  `perm_code`      varchar(64)     NULL COMMENT '权限编码',
  `require_tenant` int         NOT NULL DEFAULT 1 COMMENT '是否需要租户',
  PRIMARY KEY (`id`),
  KEY `idx_api_route` (`route_pattern`, `http_method`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='后端API资源表';

-- -------------------------------------------------------------
-- 关联表
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `sys_user_role` (
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `role_id` bigint NOT NULL COMMENT '角色ID',
  PRIMARY KEY (`user_id`, `role_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户-角色关联表';

CREATE TABLE IF NOT EXISTS `sys_role_button` (
  `role_id`   bigint NOT NULL COMMENT '角色ID',
  `button_id` bigint NOT NULL COMMENT '按钮ID',
  PRIMARY KEY (`role_id`, `button_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色-按钮关联表';

CREATE TABLE IF NOT EXISTS `sys_role_data_scope` (
  `role_id`    bigint NOT NULL COMMENT '角色ID',
  `company_id` bigint NOT NULL COMMENT '公司ID',
  PRIMARY KEY (`role_id`, `company_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色数据范围表';

CREATE TABLE IF NOT EXISTS `sys_role_window` (
  `role_id`     bigint      NOT NULL COMMENT '角色ID',
  `window_code` varchar(64) NOT NULL DEFAULT '' COMMENT '窗口编码',
  PRIMARY KEY (`role_id`, `window_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色-窗口关联表';

-- 注意：SysRoleMenu 实体也映射到本表（历史遗留），建表以 SysRolePermission 为准
CREATE TABLE IF NOT EXISTS `sys_role_permission` (
  `id`         bigint NOT NULL COMMENT '主键',
  `tenant_id`  bigint NOT NULL DEFAULT 0 COMMENT '租户ID',
  `role_id`    bigint NOT NULL DEFAULT 0 COMMENT '角色ID',
  `menu_id`    bigint NOT NULL DEFAULT 0 COMMENT '菜单ID',
  `button_id`  bigint NOT NULL DEFAULT 0 COMMENT '按钮ID，0 表示只有菜单权限',
  PRIMARY KEY (`id`),
  KEY `idx_role_perm_role` (`role_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色权限关联表';

-- =============================================================
-- 种子数据
-- =============================================================

-- 租户 / 公司
INSERT IGNORE INTO `sys_tenant` (`id`, `name`, `code`) VALUES (1, '默认租户', 'default');

-- 组织（同时充当公司，company_id 用这个 id）
INSERT IGNORE INTO `sys_org` (`id`, `tenant_id`, `parent_id`, `name`, `code`, `sort`)
VALUES (1, 1, 0, '总部', 'HQ', 0);

-- 角色：超级管理员（data_scope=1 全部数据）
INSERT IGNORE INTO `sys_role` (`id`, `tenant_id`, `code`, `name`, `data_scope`, `remark`)
VALUES (1, 1, 'admin', '超级管理员', 1, '内置角色，勿删');

-- 管理员账号：admin / admin123
-- 密码算法：MD5(明文 + userId)，userId=1 → MD5('admin1231') = cce60073403b8943757739837965f2b0
INSERT IGNORE INTO `sys_user`
  (`id`, `tenant_id`, `user_name`, `password_hash`, `company_id`, `real_name`, `mobile`, `email`, `status`)
VALUES
  (1, 1, 'admin', 'cce60073403b8943757739837965f2b0', 1, '系统管理员', NULL, NULL, 1);

INSERT IGNORE INTO `sys_user_role` (`user_id`, `role_id`) VALUES (1, 1);

-- 菜单（前端侧边栏的初始结构，可按需改）
INSERT IGNORE INTO `sys_menu` (`id`, `tenant_id`, `parent_id`, `name`, `url`, `icon`, `sort`) VALUES
  (100, 1, 0,   '系统管理', '/system',            'Setting',  10),
  (101, 1, 100, '用户管理', '/system/user',        'User',     11),
  (102, 1, 100, '角色管理', '/system/role',        'Lock',     12),
  (103, 1, 100, '菜单管理', '/system/menu',        'Menu',     13),
  (200, 1, 0,   '采购管理', '/erp/purchase',       'ShoppingCart', 20),
  (201, 1, 200, '采购订单', '/erp/purchase/order','Document', 21),
  (300, 1, 0,   '生产管理', '/mes/production',     'Cpu',      30),
  (301, 1, 300, '工位报工', '/mes/station',        'EditPen',  31),
  (302, 1, 300, '生产看板', '/mes/board',          'DataBoard',32);

-- 按钮权限示例
INSERT IGNORE INTO `sys_button` (`id`, `tenant_id`, `menu_id`, `name`, `code`) VALUES
  (1001, 1, 101, '新增', 'system:user:add'),
  (1002, 1, 101, '编辑', 'system:user:edit'),
  (1003, 1, 101, '删除', 'system:user:delete');

-- 管理员拥有全部菜单
INSERT IGNORE INTO `sys_role_permission` (`id`, `tenant_id`, `role_id`, `menu_id`, `button_id`) VALUES
  (1, 1, 1, 100, 0), (2, 1, 1, 101, 0), (3, 1, 1, 102, 0), (4, 1, 1, 103, 0),
  (5, 1, 1, 200, 0), (6, 1, 1, 201, 0),
  (7, 1, 1, 300, 0), (8, 1, 1, 301, 0), (9, 1, 1, 302, 0);

-- 管理员拥有全部按钮
INSERT IGNORE INTO `sys_role_button` (`role_id`, `button_id`) VALUES
  (1, 1001), (1, 1002), (1, 1003);

-- WPF 窗口权限示例
INSERT IGNORE INTO `sys_wpf_window` (`id`, `tenant_id`, `window_code`, `window_name`) VALUES
  (1, 1, 'MesStation', '工位报工'),
  (2, 1, 'MesBoard',   '生产看板');

INSERT IGNORE INTO `sys_role_window` (`role_id`, `window_code`) VALUES
  (1, 'MesStation'), (1, 'MesBoard');

-- =============================================================
-- 日志库：Serilog 按月份写 sys_system_log_yyyyMM
-- =============================================================
USE `log_db`;

CREATE TABLE IF NOT EXISTS `sys_system_log_202612` (
  `Id`              bigint       NOT NULL AUTO_INCREMENT,
  `Message`         longtext         NULL,
  `MessageTemplate` longtext         NULL,
  `Level`           varchar(128)     NULL,
  `TimeStamp`       datetime     NOT NULL,
  `Exception`       longtext         NULL,
  `Properties`      longtext         NULL,
  PRIMARY KEY (`Id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统日志（2026-12）';