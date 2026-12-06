import { Entity, Column, PrimaryGeneratedColumn, OneToMany, ManyToOne, JoinColumn } from 'typeorm';
import { LeaveApplication } from '../leave/leave.entity';
import { ExpenseApplication } from '../expense/expense.entity';
import { ApprovalRecord } from '../approval/approval.entity';

/**
 * 用户角色枚举
 * 定义系统中所有用户的角色类型
 */
export enum UserRole {
  EMPLOYEE = 'EMPLOYEE',      // 普通员工
  MANAGER = 'MANAGER',        // 部门经理
  HR = 'HR',                  // 人力资源
  FINANCE = 'FINANCE',        // 财务
  DIRECTOR = 'DIRECTOR',      // 总监
  ADMIN = 'ADMIN',            // 系统管理员
  IT = 'IT',                  // IT管理员
  PURCHASING = 'PURCHASING',  // 采购
  CEO = 'CEO',                // 首席执行官
}

/**
 * 部门枚举
 * 定义系统中所有部门
 */
export enum Department {
  IT = 'IT部门',              // IT部门
  FINANCE = '财务部门',        // 财务部门
  HR = 'HR部门',              // HR部门
  PURCHASING = '采购部门',    // 采购部门
  EMPLOYEE = '普通员工部门',  // 普通员工部门
  HEADER = 'header部门',      // 管理层部门
}

/**
 * 用户实体类
 * @Entity('users') - 标记为数据库实体，映射到 users 表
 */
@Entity('users')
export class User {
  /**
   * @PrimaryGeneratedColumn('uuid') - 主键，自动生成 UUID 格式
   */
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /**
   * @Column({ unique: true, nullable: false }) - 普通列
   * unique: true - 唯一约束，不允许重复邮箱
   * nullable: false - 非空约束，必须有值
   */
  @Column({ unique: true, nullable: false })
  email: string;

  /**
   * @Column({ nullable: false }) - 非空普通列
   * 存储加密后的密码
   */
  @Column({ nullable: false })
  password: string;

  /**
   * @Column({ nullable: false }) - 非空普通列
   * 用户姓名
   */
  @Column({ nullable: false })
  name: string;

  /**
   * @Column({ type: 'enum', enum: UserRole, default: UserRole.EMPLOYEE }) - 枚举类型列
   * type: 'enum' - 数据库类型为枚举
   * enum: UserRole - 使用 UserRole 枚举定义的值
   * default: UserRole.EMPLOYEE - 默认值为普通员工
   */
  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.EMPLOYEE,
  })
  role: UserRole;

  /**
   * @Column({ nullable: true }) - 可空普通列
   * 用户所属部门，允许为空
   */
  @Column({ nullable: true })
  department: string;

  /**
   * @Column({ name: 'manager_id', nullable: true }) - 可空普通列
   * name: 'manager_id' - 数据库列名为 manager_id（驼峰转下划线）
   * 上级经理的 ID，用于构建组织架构
   */
  @Column({ name: 'manager_id', nullable: true })
  managerId: string;

  /**
   * @Column({ name: 'need_password_change', default: false }) - 布尔类型列
   * name: 'need_password_change' - 数据库列名
   * default: false - 默认值为 false
   * 标识用户是否需要修改密码（首次登录时为 true）
   */
  @Column({ name: 'need_password_change', default: false })
  needPasswordChange: boolean;

  /**
   * @ManyToOne(() => User, (user) => user.subordinates) - 多对一关系
   * () => User - 关联的实体类
   * (user) => user.subordinates - 反向关系属性名（下级员工列表）
   * 表示当前用户的上级经理（多个员工可以有同一个经理）
   */
  @ManyToOne(() => User, (user) => user.subordinates)
  /**
   * @JoinColumn({ name: 'manager_id' }) - 指定外键列名
   * 关联到 manager_id 字段
   */
  @JoinColumn({ name: 'manager_id' })
  manager: User;

  /**
   * @OneToMany(() => User, (user) => user.manager) - 一对多关系
   * () => User - 关联的实体类
   * (user) => user.manager - 反向关系属性名（上级经理）
   * 表示当前用户的所有下级员工（一个经理可以有多个下属）
   */
  @OneToMany(() => User, (user) => user.manager)
  subordinates: User[];

  /**
   * @OneToMany(() => LeaveApplication, (leave) => leave.applicant) - 一对多关系
   * 表示当前用户提交的所有请假申请
   */
  @OneToMany(() => LeaveApplication, (leave) => leave.applicant)
  leaveApplications: LeaveApplication[];

  /**
   * @OneToMany(() => ExpenseApplication, (expense) => expense.applicant) - 一对多关系
   * 表示当前用户提交的所有报销申请
   */
  @OneToMany(() => ExpenseApplication, (expense) => expense.applicant)
  expenseApplications: ExpenseApplication[];

  /**
   * @OneToMany(() => ApprovalRecord, (record) => record.approver) - 一对多关系
   * 表示当前用户参与审批的所有审批记录
   */
  @OneToMany(() => ApprovalRecord, (record) => record.approver)
  approvalRecords: ApprovalRecord[];

  /**
   * @Column({ name: 'created_at', default: () => 'CURRENT_TIMESTAMP' }) - 创建时间列
   * name: 'created_at' - 数据库列名
   * default: () => 'CURRENT_TIMESTAMP' - 默认值为数据库当前时间
   * 记录用户创建时间
   */
  @Column({ name: 'created_at', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  /**
   * @Column({ name: 'updated_at', default: () => 'CURRENT_TIMESTAMP' }) - 更新时间列
   * 记录用户最后更新时间
   */
  @Column({ name: 'updated_at', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;
}