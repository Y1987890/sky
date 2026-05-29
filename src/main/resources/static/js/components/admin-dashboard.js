Vue.component('admin-dashboard', {
    props: ['activeTab'],
    template: `
        <div>
            <header class="chinese-header">
                <div class="header-content">
                    <div class="logo">优选商城 - 管理后台</div>
                    <nav class="nav-menu">
                        <div class="nav-item" @click="currentTab = 'overview'">数据概览</div>
                        <div class="nav-item" @click="currentTab = 'products'">商品管理</div>
                        <div class="nav-item" @click="currentTab = 'orders'">订单管理</div>
                        <div class="nav-item" @click="currentTab = 'users'">用户管理</div>
                        <div class="nav-item" @click="currentTab = 'categories'">分类管理</div>
                        <div class="nav-item" @click="currentTab = 'coupons'">优惠券管理</div>
                    </nav>
                    <div class="user-actions">
                        <div class="user-btn" @click="logout">退出登录</div>
                    </div>
                </div>
            </header>

            <div class="chinese-section">
                <div v-if="currentTab === 'overview'">
                    <div class="chinese-section-title">
                        <h2>数据概览</h2>
                    </div>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin-bottom: 30px;">
                        <div class="chinese-stat-card">
                            <div class="stat-icon">📊</div>
                            <div class="stat-value">{{ statistics.totalOrders || 0 }}</div>
                            <div class="stat-label">总订单数</div>
                        </div>
                        <div class="chinese-stat-card">
                            <div class="stat-icon">💰</div>
                            <div class="stat-value">¥{{ statistics.totalAmount || 0 }}</div>
                            <div class="stat-label">总销售额</div>
                        </div>
                        <div class="chinese-stat-card">
                            <div class="stat-icon">👥</div>
                            <div class="stat-value">{{ statistics.totalUsers || 0 }}</div>
                            <div class="stat-label">总用户数</div>
                        </div>
                        <div class="chinese-stat-card">
                            <div class="stat-icon">🎁</div>
                            <div class="stat-value">{{ statistics.totalProducts || 0 }}</div>
                            <div class="stat-label">商品总数</div>
                        </div>
                        <div class="chinese-stat-card">
                            <div class="stat-icon">🎫</div>
                            <div class="stat-value">{{ statistics.totalCoupons || 0 }}</div>
                            <div class="stat-label">优惠券总数</div>
                        </div>
                        <div class="chinese-stat-card">
                            <div class="stat-icon">📦</div>
                            <div class="stat-value">{{ statistics.pendingOrders || 0 }}</div>
                            <div class="stat-label">待发货订单</div>
                        </div>
                    </div>
                    <div class="chinese-chart-container">
                        <div class="chart-title">订单统计</div>
                        <div ref="orderChart" style="width: 100%; height: 400px;"></div>
                    </div>
                </div>

                <div v-if="currentTab === 'products'">
                    <div class="chinese-section-title">
                        <h2>商品管理</h2>
                    </div>
                    <div class="chinese-card">
                        <div style="margin-bottom: 20px; display: flex; gap: 10px;">
                            <el-input v-model="productKeyword" placeholder="搜索商品" style="width: 200px;"></el-input>
                            <el-button type="primary" @click="loadProducts">搜索</el-button>
                            <el-button type="success" @click="showProductDialog = true">添加商品</el-button>
                        </div>
                        <table class="chinese-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>商品图片</th>
                                    <th>商品名称</th>
                                    <th>品牌</th>
                                    <th>价格</th>
                                    <th>库存</th>
                                    <th>销量</th>
                                    <th>状态</th>
                                    <th>操作</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="product in products" :key="product.id">
                                    <td>{{ product.id }}</td>
                                    <td><img :src="product.mainImage" alt="商品图片" style="width: 60px; height: 60px; object-fit: cover;"></td>
                                    <td>{{ product.name }}</td>
                                    <td>{{ product.brand || '-' }}</td>
                                    <td>¥{{ product.price }}</td>
                                    <td>{{ product.stock }}</td>
                                    <td>{{ product.sales }}</td>
                                    <td>
                                        <span :class="product.status === 1 ? 'status-badge active' : 'status-badge inactive'">
                                            {{ product.status === 1 ? '上架' : '下架' }}
                                        </span>
                                    </td>
                                    <td>
                                        <el-button type="primary" size="small" @click="editProduct(product)">编辑</el-button>
                                        <el-button :type="product.status === 1 ? 'warning' : 'success'" size="small" @click="toggleProductStatus(product)">
                                            {{ product.status === 1 ? '下架' : '上架' }}
                                        </el-button>
                                        <el-button type="danger" size="small" @click="deleteProduct(product)">删除</el-button>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <div v-if="currentTab === 'orders'">
                    <div class="chinese-section-title">
                        <h2>订单管理</h2>
                    </div>
                    <div class="chinese-card">
                        <div style="margin-bottom: 20px; display: flex; gap: 10px;">
                            <el-select v-model="orderStatus" placeholder="订单状态" style="width: 150px;">
                                <el-option label="全部" value="all"></el-option>
                                <el-option label="待付款" :value="0"></el-option>
                                <el-option label="待发货" :value="1"></el-option>
                                <el-option label="待收货" :value="2"></el-option>
                                <el-option label="已完成" :value="3"></el-option>
                                <el-option label="已取消" :value="4"></el-option>
                            </el-select>
                            <el-button type="primary" @click="loadOrders">筛选</el-button>
                        </div>
                        <table class="chinese-table">
                            <thead>
                                <tr>
                                    <th>订单号</th>
                                    <th>用户ID</th>
                                    <th>订单金额</th>
                                    <th>状态</th>
                                    <th>创建时间</th>
                                    <th>操作</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="order in orders" :key="order.id">
                                    <td>{{ order.orderNo }}</td>
                                    <td>{{ order.userId }}</td>
                                    <td>¥{{ order.actualAmount }}</td>
                                    <td>
                                        <span :class="getOrderStatusClass(order.status)">
                                            {{ getOrderStatus(order.status) }}
                                        </span>
                                    </td>
                                    <td>{{ formatDate(order.createTime) }}</td>
                                    <td>
                                        <el-button type="primary" size="small" @click="viewOrderDetail(order)">详情</el-button>
                                        <el-button v-if="order.status === 1" type="success" size="small" @click="deliverOrder(order)">发货</el-button>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <div v-if="currentTab === 'users'">
                    <div class="chinese-section-title">
                        <h2>用户管理</h2>
                    </div>
                    <div class="chinese-card">
                        <div style="margin-bottom: 20px; display: flex; gap: 10px;">
                            <el-input v-model="userKeyword" placeholder="搜索用户" style="width: 200px;"></el-input>
                            <el-button type="primary" @click="loadUsers">搜索</el-button>
                        </div>
                        <table class="chinese-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>用户名</th>
                                    <th>昵称</th>
                                    <th>邮箱</th>
                                    <th>手机号</th>
                                    <th>余额</th>
                                    <th>积分</th>
                                    <th>注册时间</th>
                                    <th>状态</th>
                                    <th>操作</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="user in users" :key="user.id">
                                    <td>{{ user.id }}</td>
                                    <td>{{ user.username }}</td>
                                    <td>{{ user.nickname || '-' }}</td>
                                    <td>{{ user.email }}</td>
                                    <td>{{ user.phone }}</td>
                                    <td>¥{{ user.balance || 0 }}</td>
                                    <td>{{ user.points || 0 }}</td>
                                    <td>{{ formatDate(user.registerTime) }}</td>
                                    <td>
                                        <span :class="user.status === 1 ? 'status-badge active' : 'status-badge inactive'">
                                            {{ user.status === 1 ? '正常' : '禁用' }}
                                        </span>
                                    </td>
                                    <td>
                                        <el-button :type="user.status === 1 ? 'warning' : 'success'" size="small" @click="toggleUserStatus(user)">
                                            {{ user.status === 1 ? '禁用' : '启用' }}
                                        </el-button>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <div v-if="currentTab === 'categories'">
                    <div class="chinese-section-title">
                        <h2>分类管理</h2>
                    </div>
                    <div class="chinese-card">
                        <div style="margin-bottom: 20px;">
                            <el-button type="success" @click="showCategoryDialog = true">添加分类</el-button>
                        </div>
                        <table class="chinese-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>分类名称</th>
                                    <th>父分类</th>
                                    <th>排序</th>
                                    <th>状态</th>
                                    <th>操作</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="category in categories" :key="category.id">
                                    <td>{{ category.id }}</td>
                                    <td>{{ category.name }}</td>
                                    <td>{{ category.parentId === 0 ? '顶级分类' : category.parentId }}</td>
                                    <td>{{ category.sortOrder }}</td>
                                    <td>{{ category.status === 1 ? '启用' : '禁用' }}</td>
                                    <td>
                                        <el-button type="primary" size="small" @click="editCategory(category)">编辑</el-button>
                                        <el-button type="danger" size="small" @click="deleteCategory(category)">删除</el-button>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <div v-if="currentTab === 'coupons'">
                    <div class="chinese-section-title">
                        <h2>优惠券管理</h2>
                    </div>
                    <div class="chinese-card">
                        <div style="margin-bottom: 20px;">
                            <el-button type="success" @click="showCouponDialog = true">添加优惠券</el-button>
                        </div>
                        <table class="chinese-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>优惠券名称</th>
                                    <th>类型</th>
                                    <th>优惠值</th>
                                    <th>发行数量</th>
                                    <th>已领取</th>
                                    <th>已使用</th>
                                    <th>状态</th>
                                    <th>操作</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="coupon in coupons" :key="coupon.id">
                                    <td>{{ coupon.id }}</td>
                                    <td>{{ coupon.name }}</td>
                                    <td>{{ coupon.type === 1 ? '满减券' : '折扣券' }}</td>
                                    <td>{{ coupon.type === 1 ? '¥' + coupon.discountValue : coupon.discountValue + '折' }}</td>
                                    <td>{{ coupon.totalCount }}</td>
                                    <td>{{ coupon.receivedCount }}</td>
                                    <td>{{ coupon.usedCount }}</td>
                                    <td>{{ coupon.status === 1 ? '启用' : '禁用' }}</td>
                                    <td>
                                        <el-button type="primary" size="small" @click="editCoupon(coupon)">编辑</el-button>
                                        <el-button type="danger" size="small" @click="deleteCoupon(coupon)">删除</el-button>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>

        <el-dialog title="订单详情" :visible.sync="showOrderDetailDialog" width="600px">
            <div v-if="selectedOrder">
                <div style="margin-bottom: 20px; padding-bottom: 15px; border-bottom: 1px solid var(--border-color);">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                        <span><strong>订单号：</strong>{{ selectedOrder.orderNo }}</span>
                        <span class="status-badge" :class="getOrderStatusClass(selectedOrder.status).replace('status-badge ', '')">
                            {{ getOrderStatus(selectedOrder.status) }}
                        </span>
                    </div>
                    <div><strong>用户ID：</strong>{{ selectedOrder.userId }}</div>
                    <div><strong>订单金额：</strong>¥{{ selectedOrder.actualAmount }}</div>
                    <div><strong>创建时间：</strong>{{ formatDate(selectedOrder.createTime) }}</div>
                </div>

                <div v-if="selectedOrder.items && selectedOrder.items.length > 0">
                    <h4 style="margin-bottom: 15px; color: var(--secondary-color);">商品详情</h4>
                    <div v-for="item in selectedOrder.items" :key="item.id" style="display: flex; align-items: center; gap: 15px; margin-bottom: 15px; padding: 10px; background: rgba(196, 30, 58, 0.03); border-radius: 8px;">
                        <img :src="item.product?.mainImage" alt="商品图片" style="width: 80px; height: 80px; object-fit: cover; border-radius: 4px;">
                        <div style="flex: 1;">
                            <div style="font-weight: bold;">{{ item.product?.name }}</div>
                            <div style="font-size: 12px; color: var(--light-text);">{{ item.product?.brand }} | {{ item.product?.specs }}</div>
                        </div>
                        <div style="text-align: right;">
                            <div style="font-weight: bold;">¥{{ item.product?.price }}</div>
                            <div style="font-size: 12px; color: var(--light-text);">x{{ item.quantity }}</div>
                            <div style="font-weight: bold; color: var(--primary-color);">¥{{ (item.product?.price * item.quantity).toFixed(2) }}</div>
                        </div>
                    </div>
                </div>

                <div v-if="selectedOrder.address" style="margin-top: 20px; padding-top: 15px; border-top: 1px solid var(--border-color);">
                    <h4 style="margin-bottom: 15px; color: var(--secondary-color);">收货地址</h4>
                    <div><strong>收货人：</strong>{{ selectedOrder.address.receiverName }} {{ selectedOrder.address.receiverPhone }}</div>
                    <div><strong>地址：</strong>{{ selectedOrder.address.province }} {{ selectedOrder.address.city }} {{ selectedOrder.address.district }} {{ selectedOrder.address.detailedAddress }}</div>
                </div>
            </div>
            <div slot="footer" class="dialog-footer">
                <el-button @click="showOrderDetailDialog = false">关闭</el-button>
            </div>
        </el-dialog>
    `,
    data() {
        return {
            currentTab: 'overview',
            statistics: {},
            products: [],
            orders: [],
            users: [],
            categories: [],
            coupons: [],
            productKeyword: '',
            userKeyword: '',
            orderStatus: 'all',
            showProductDialog: false,
            showCategoryDialog: false,
            showCouponDialog: false,
            showOrderDetailDialog: false,
            selectedOrder: null
        };
    },
    mounted() {
        if (this.activeTab) {
            this.currentTab = this.activeTab;
        }
        this.loadStatistics();
        this.loadProducts();
        this.loadOrders();
        this.loadUsers();
        this.loadCategories();
        this.loadCoupons();
    },
    watch: {
        currentTab(newVal) {
            if (newVal === 'overview') {
                this.$nextTick(() => {
                    this.initOrderChart();
                });
            }
        }
    },
    methods: {
        async loadStatistics() {
            try {
                const [orderRes, productRes, userRes, couponRes] = await Promise.all([
                    api.order.getStatistics(),
                    api.product.getList({ current: 1, size: 1 }),
                    api.user.getList({ current: 1, size: 1 }),
                    api.coupon.getList({ current: 1, size: 1 })
                ]);
                
                this.statistics = {
                    totalOrders: orderRes.data?.find(s => s.name === '总订单数')?.value || 0,
                    totalAmount: '0',
                    totalUsers: userRes.data?.total || 0,
                    totalProducts: productRes.data?.total || 0,
                    totalCoupons: couponRes.data?.total || 0,
                    pendingOrders: this.orders.filter(o => o.status === 1).length
                };
            } catch (error) {
                console.error('加载统计数据失败:', error);
            }
        },
        async loadProducts() {
            try {
                const response = await api.product.getList({ current: 1, size: 100 });
                this.products = response.data?.records || [];
            } catch (error) {
                console.error('加载商品失败:', error);
            }
        },
        async loadOrders() {
            const token = localStorage.getItem('adminToken');
            try {
                const response = await api.admin.getOrders(token, { current: 1, size: 100, status: this.orderStatus === 'all' ? null : this.orderStatus, orderNo: this.orderNo });
                this.orders = response.data?.records || [];
            } catch (error) {
                console.error('加载订单失败:', error);
            }
        },
        async loadUsers() {
            try {
                const response = await api.user.getList({ current: 1, size: 100, keyword: this.userKeyword });
                this.users = response.data?.records || [];
            } catch (error) {
                console.error('加载用户失败:', error);
            }
        },
        async loadCategories() {
            try {
                const response = await api.category.getList({ current: 1, size: 100 });
                this.categories = response.data?.records || [];
            } catch (error) {
                console.error('加载分类失败:', error);
            }
        },
        async loadCoupons() {
            try {
                const response = await api.coupon.getList({ current: 1, size: 100 });
                this.coupons = response.data?.records || [];
            } catch (error) {
                console.error('加载优惠券失败:', error);
            }
        },
        initOrderChart() {
            const chart = echarts.init(this.$refs.orderChart);
            const option = {
                title: {
                    text: '订单状态分布'
                },
                tooltip: {
                    trigger: 'item'
                },
                legend: {
                    orient: 'vertical',
                    left: 'left'
                },
                series: [
                    {
                        name: '订单状态',
                        type: 'pie',
                        radius: '50%',
                        data: [
                            { value: this.orders.filter(o => o.status === 0).length, name: '待付款' },
                            { value: this.orders.filter(o => o.status === 1).length, name: '待发货' },
                            { value: this.orders.filter(o => o.status === 2).length, name: '待收货' },
                            { value: this.orders.filter(o => o.status === 3).length, name: '已完成' },
                            { value: this.orders.filter(o => o.status === 4).length, name: '已取消' }
                        ],
                        emphasis: {
                            itemStyle: {
                                shadowBlur: 10,
                                shadowOffsetX: 0,
                                shadowColor: 'rgba(0, 0, 0, 0.5)'
                            }
                        }
                    }
                ]
            };
            chart.setOption(option);
        },
        getOrderStatus(status) {
            const statusMap = {
                0: '待付款',
                1: '待发货',
                2: '待收货',
                3: '已完成',
                4: '已取消',
                5: '退款中',
                6: '已退款'
            };
            return statusMap[status] || '未知';
        },
        getOrderStatusClass(status) {
            const classMap = {
                0: 'status-badge warning',
                1: 'status-badge primary',
                2: 'status-badge info',
                3: 'status-badge active',
                4: 'status-badge inactive',
                5: 'status-badge warning',
                6: 'status-badge inactive'
            };
            return classMap[status] || 'status-badge';
        },
        async toggleProductStatus(product) {
            try {
                const newStatus = product.status === 1 ? 0 : 1;
                await api.product.update(product.id, { status: newStatus });
                product.status = newStatus;
                this.$message.success(product.status === 1 ? '上架成功' : '下架成功');
            } catch (error) {
                this.$message.error('操作失败');
            }
        },
        async deliverOrder(order) {
            this.$confirm('确定发货吗？', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(async () => {
                try {
                    await api.order.updateStatus(order.id, 2);
                    order.status = 2;
                    this.$message.success('发货成功');
                } catch (error) {
                    this.$message.error('发货失败');
                }
            });
        },
        async toggleUserStatus(user) {
            try {
                const newStatus = user.status === 1 ? 0 : 1;
                await api.admin.updateUserStatus(user.id, newStatus);
                user.status = newStatus;
                this.$message.success(user.status === 1 ? '启用成功' : '禁用成功');
            } catch (error) {
                this.$message.error('操作失败');
            }
        },
        formatDate(dateStr) {
            if (!dateStr) return '';
            const date = new Date(dateStr);
            return date.toLocaleString('zh-CN');
        },
        editProduct(product) {
            this.$message.info('编辑功能待实现');
        },
        deleteProduct(product) {
            this.$confirm('确定删除该商品吗？', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(async () => {
                try {
                    await api.product.delete(product.id);
                    this.$message.success('删除成功');
                    this.loadProducts();
                } catch (error) {
                    this.$message.error('删除失败');
                }
            });
        },
        viewOrderDetail(order) {
            this.selectedOrder = order;
            this.showOrderDetailDialog = true;
        },
        editCategory(category) {
            this.$message.info('编辑功能待实现');
        },
        deleteCategory(category) {
            this.$confirm('确定删除该分类吗？', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(async () => {
                try {
                    await api.category.delete(category.id);
                    this.$message.success('删除成功');
                    this.loadCategories();
                } catch (error) {
                    this.$message.error('删除失败');
                }
            });
        },
        editCoupon(coupon) {
            this.$message.info('编辑功能待实现');
        },
        deleteCoupon(coupon) {
            this.$confirm('确定删除该优惠券吗？', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(async () => {
                try {
                    await api.coupon.delete(coupon.id);
                    this.$message.success('删除成功');
                    this.loadCoupons();
                } catch (error) {
                    this.$message.error('删除失败');
                }
            });
        },
        logout() {
            localStorage.removeItem('adminToken');
            localStorage.removeItem('adminInfo');
            this.$emit('navigate', 'home');
            this.$message.success('退出登录成功');
        }
    }
});