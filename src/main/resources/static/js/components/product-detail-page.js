Vue.component('product-detail-page', {
    props: ['productId'],
    template: `
        <div>
            <header class="chinese-header">
                <div class="header-content">
                    <div class="logo" @click="$emit('navigate', 'home')" style="cursor: pointer;">优选商城</div>
                    <nav class="nav-menu">
                        <div class="nav-item" @click="$emit('navigate', 'home')">首页</div>
                        <div class="nav-item" @click="$emit('navigate', 'cart')">购物车</div>
                    </nav>
                </div>
            </header>

            <div class="product-detail-container" v-if="product">
                <div class="product-main">
                    <div class="product-image-section">
                        <div class="main-image-wrapper">
                            <div class="main-image">
                                <img :src="product.mainImage" alt="商品图片" style="width: 100%; height: 100%; object-fit: contain;">
                            </div>
                            <div class="image-decoration">
                                <div class="corner-ornament top-left"></div>
                                <div class="corner-ornament top-right"></div>
                                <div class="corner-ornament bottom-left"></div>
                                <div class="corner-ornament bottom-right"></div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="product-info-section">
                        <div class="product-title-wrapper">
                            <h1 class="product-title">{{ product.name }}</h1>
                            <div class="product-tags">
                                <span class="chinese-tag hot" v-if="product.isHot">🔥 热销</span>
                                <span class="chinese-tag new" v-if="product.isNew">✨ 新品</span>
                                <span class="chinese-tag discount" v-if="product.discount">💰 特惠</span>
                            </div>
                        </div>
                        
                        <div class="product-description">
                            <p>{{ product.description }}</p>
                        </div>
                        
                        <div class="price-section">
                            <div class="current-price">
                                <span class="currency">¥</span>
                                <span class="amount">{{ product.price }}</span>
                            </div>
                            <div class="original-price" v-if="product.originalPrice">
                                原价 ¥{{ product.originalPrice }}
                            </div>
                            <div class="discount-badge" v-if="product.originalPrice">
                                省 ¥{{ (product.originalPrice - product.price).toFixed(2) }}
                            </div>
                        </div>
                        
                        <div class="product-stats">
                            <div class="stat-item">
                                <span class="stat-label">库存</span>
                                <span class="stat-value" :class="{ 'low-stock': product.stock < 10 }">{{ product.stock }}件</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-label">销量</span>
                                <span class="stat-value">{{ product.sales }}件</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-label">好评率</span>
                                <span class="stat-value">{{ positiveRate }}%</span>
                            </div>
                        </div>
                        
                        <div class="quantity-section">
                            <span class="quantity-label">购买数量：</span>
                            <div class="quantity-control">
                                <button class="qty-btn" @click="decreaseQty" :disabled="quantity <= 1">-</button>
                                <input type="number" v-model="quantity" :min="1" :max="product.stock" class="qty-input" />
                                <button class="qty-btn" @click="increaseQty" :disabled="quantity >= product.stock">+</button>
                            </div>
                        </div>
                        
                        <div class="action-buttons">
                            <button class="action-btn cart-btn" @click="addToCart">
                                <span class="btn-icon">🛒</span>
                                <span class="btn-text">加入购物车</span>
                            </button>
                            <button class="action-btn buy-btn" @click="buyNow">
                                <span class="btn-icon">⚡</span>
                                <span class="btn-text">立即购买</span>
                            </button>
                        </div>
                    </div>
                </div>

                <div class="product-tabs">
                    <div class="tabs-header">
                        <div 
                            class="tab-item" 
                            :class="{ active: activeTab === 'details' }"
                            @click="activeTab = 'details'"
                        >商品详情</div>
                        <div 
                            class="tab-item" 
                            :class="{ active: activeTab === 'params' }"
                            @click="activeTab = 'params'"
                        >商品参数</div>
                        <div 
                            class="tab-item" 
                            :class="{ active: activeTab === 'reviews' }"
                            @click="activeTab = 'reviews'"
                        >用户评价 ({{ reviews.length }})</div>
                    </div>
                    
                    <div class="tabs-content">
                        <div v-show="activeTab === 'details'" class="tab-panel">
                            <div class="detail-section">
                                <h3 class="section-title">📋 商品介绍</h3>
                                <p class="detail-content">{{ product.detail || '暂无详细介绍' }}</p>
                            </div>
                            <div class="detail-section">
                                <h3 class="section-title">🎯 商品特点</h3>
                                <ul class="feature-list">
                                    <li>品质保证，正品行货</li>
                                    <li>七天无理由退换</li>
                                    <li>全国包邮配送</li>
                                    <li>专属客服服务</li>
                                </ul>
                            </div>
                        </div>
                        
                        <div v-show="activeTab === 'params'" class="tab-panel">
                            <div class="params-table">
                                <div class="param-row">
                                    <span class="param-label">商品编号</span>
                                    <span class="param-value">{{ product.id || 'N/A' }}</span>
                                </div>
                                <div class="param-row">
                                    <span class="param-label">商品分类</span>
                                    <span class="param-value">{{ categoryName }}</span>
                                </div>
                                <div class="param-row">
                                    <span class="param-label">品牌</span>
                                    <span class="param-value">{{ product.brand || 'N/A' }}</span>
                                </div>
                                <div class="param-row">
                                    <span class="param-label">规格</span>
                                    <span class="param-value">{{ product.specs || 'N/A' }}</span>
                                </div>
                                <div class="param-row">
                                    <span class="param-label">产地</span>
                                    <span class="param-value">{{ product.origin || 'N/A' }}</span>
                                </div>
                                <div class="param-row">
                                    <span class="param-label">保质期</span>
                                    <span class="param-value">{{ product.expiryDate || 'N/A' }}</span>
                                </div>
                            </div>
                        </div>
                        
                        <div v-show="activeTab === 'reviews'" class="tab-panel">
                            <div v-if="reviews.length > 0">
                                <div v-for="review in reviews" :key="review.id" class="review-card">
                                    <div class="review-header">
                                        <div class="reviewer-info">
                                            <div class="reviewer-avatar">👤</div>
                                            <span class="reviewer-name">用户{{ review.userId }}</span>
                                        </div>
                                        <div class="review-rating">
                                            <span>{{ '★'.repeat(review.rating) }}{{ '☆'.repeat(5 - review.rating) }}</span>
                                        </div>
                                    </div>
                                    <div class="review-content">{{ review.content }}</div>
                                    <div class="review-date">{{ review.createTime }}</div>
                                </div>
                            </div>
                            <div v-else class="empty-reviews">
                                <div class="empty-icon">💭</div>
                                <p>暂无评价，快来做第一个评价的人吧！</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="related-section">
                    <div class="section-header">
                        <h2 class="section-title">🎁 相关推荐</h2>
                    </div>
                    <div class="related-products">
                        <div v-for="item in relatedProducts" :key="item.id" class="related-product-card" @click="viewProduct(item.id)">
                            <div class="related-product-image">{{ getProductEmoji(item.categoryId) }}</div>
                            <div class="related-product-name">{{ item.name }}</div>
                            <div class="related-product-price">¥{{ item.price }}</div>
                        </div>
                    </div>
                </div>
            </div>

            <div v-else class="loading-state">
                <div class="loading-spinner">⏳</div>
                <p>加载中...</p>
            </div>
        </div>
    `,
    data() {
        return {
            product: null,
            quantity: 1,
            relatedProducts: [],
            reviews: [],
            activeTab: 'details',
            positiveRate: 100,
            categoryName: ''
        };
    },
    watch: {
        productId: {
            immediate: true,
            handler(newVal) {
                if (newVal) {
                    this.loadProductDetail();
                    this.loadRelatedProducts();
                    this.loadReviews();
                }
            }
        }
    },
    methods: {
        async loadProductDetail() {
            try {
                const response = await api.product.getDetail(this.productId);
                if (response.code === 200) {
                    this.product = response.data;
                    this.updateCategoryName(this.product.categoryId);
                    this.calculatePositiveRate();
                }
            } catch (error) {
                console.error('加载商品详情失败:', error);
                this.$message.error('加载商品详情失败');
            }
        },
        async loadRelatedProducts() {
            try {
                const response = await api.product.getRelated(this.product?.categoryId, this.productId, 6);
                if (response.code === 200) {
                    this.relatedProducts = response.data;
                }
            } catch (error) {
                console.error('加载相关商品失败:', error);
            }
        },
        async loadReviews() {
            try {
                const response = await api.review.getByProduct(this.productId);
                if (response.code === 200) {
                    this.reviews = response.data;
                    this.calculatePositiveRate();
                }
            } catch (error) {
                console.error('加载评价失败:', error);
            }
        },
        updateCategoryName(categoryId) {
            const categories = {
                6: '手机数码',
                7: '电脑办公',
                8: '智能设备',
                9: '男装',
                10: '女装',
                11: '鞋靴',
                12: '休闲食品',
                13: '生鲜果蔬',
                14: '酒水饮料',
                15: '家居用品',
                16: '家具装饰',
                17: '家纺床品'
            };
            this.categoryName = categories[categoryId] || '其他';
        },
        calculatePositiveRate() {
            if (this.reviews.length === 0) {
                this.positiveRate = 100;
                return;
            }
            const positiveCount = this.reviews.filter(r => r.rating >= 4).length;
            this.positiveRate = Math.round((positiveCount / this.reviews.length) * 100);
        },
        decreaseQty() {
            if (this.quantity > 1) {
                this.quantity--;
            }
        },
        increaseQty() {
            if (this.quantity < this.product?.stock) {
                this.quantity++;
            }
        },
        async addToCart() {
            const token = localStorage.getItem('token');
            if (!token) {
                this.$message.warning('请先登录');
                return;
            }
            try {
                await api.cart.add(token, {
                    productId: this.productId,
                    quantity: this.quantity
                });
                this.$message.success('添加到购物车成功');
            } catch (error) {
                this.$message.error('添加到购物车失败');
            }
        },
        buyNow() {
            this.addToCart().then(() => {
                this.$emit('navigate', 'cart');
            });
        },
        viewProduct(productId) {
            this.$emit('navigate', 'product-detail', { productId });
        },
        getProductEmoji(categoryId) {
            const emojis = {
                6: '📱',
                7: '💻',
                8: '⌚',
                9: '👔',
                10: '👗',
                11: '👟',
                12: '🍪',
                13: '🍎',
                14: '🍷',
                15: '🏠',
                16: '🛋️',
                17: '🛏️'
            };
            return emojis[categoryId] || '🎁';
        }
    }
});