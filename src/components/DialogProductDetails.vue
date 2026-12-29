<template>
  <q-dialog
    :maximized="$q.platform.is.mobile || $q.screen.lt.sm"
    :model-value="show"
    aria-labelledby="product-dialog-title"
    transition-show="scale"
    transition-hide="scale"
    @before-hide="handleClose"
  >
    <q-card class="product-detail-dialog">
      <header class="product-detail-header">
        <div class="product-detail-heading">
          <div class="product-detail-heading-icon">
            <q-icon name="mdi-tag-outline" size="21px" />
          </div>
          <div>
            <div class="product-detail-eyebrow">Conheça os detalhes</div>
            <h2 id="product-dialog-title">Detalhes do produto</h2>
          </div>
        </div>

        <q-btn
          flat
          round
          dense
          icon="mdi-close"
          aria-label="Fechar detalhes do produto"
          class="product-detail-close"
          v-close-popup
        />
      </header>

      <q-separator />

      <div class="product-detail-content">
        <div class="product-detail-image-panel">
          <q-img
            v-if="product.img_url"
            :src="product.img_url"
            :alt="`Imagem de ${product.name}`"
            fit="contain"
            class="product-detail-image"
          >
            <template #error>
              <div class="product-detail-image-placeholder">
                <q-icon name="mdi-image-off-outline" size="42px" />
                <span>Imagem indisponível</span>
              </div>
            </template>
          </q-img>
          <div v-else class="product-detail-image-placeholder">
            <q-icon name="mdi-image-outline" size="42px" />
            <span>Sem imagem disponível</span>
          </div>
        </div>

        <section class="product-detail-copy" aria-labelledby="product-name">
          <q-chip dense class="product-detail-label">
            <q-icon name="mdi-package-variant-closed" size="16px" class="q-mr-xs" />
            Produto da loja
          </q-chip>
          <h3 id="product-name">{{ product.name }}</h3>

          <div class="product-detail-price">
            <span class="product-detail-price-label">Preço</span>
            <span class="product-detail-price-value">{{ formatCurrency(product.price) }}</span>
          </div>

          <div class="product-detail-description">
            <div class="product-detail-description-title">Sobre este produto</div>
            <div
              v-if="product.description"
              class="product-description-content"
              v-html="product.description"
            />
            <p v-else class="product-description-empty">
              Entre em contato com a loja para saber mais sobre este produto.
            </p>
          </div>
        </section>
      </div>

      <q-separator />

      <q-card-actions class="product-detail-actions">
        <div class="product-detail-action-note">
          <q-icon name="mdi-shield-check-outline" size="18px" />
          Fale diretamente com a loja
        </div>
        <q-space />
        <q-btn
          no-caps
          outline
          color="primary"
          label="Fechar"
          class="product-detail-dismiss"
          v-close-popup
        />
        <q-btn
          v-if="brand.phone"
          no-caps
          unelevated
          label="WhatsApp"
          icon="mdi-whatsapp"
          aria-label="Comprar pelo WhatsApp"
          color="positive"
          class="product-detail-buy"
          @click="handleSendWpp"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script>
import { defineComponent } from 'vue'
import { formatCurrency } from '@/utils/format'
import { openURL } from 'quasar'
import UseApi from '@/composables/UseApi'

export default defineComponent({
  name: 'DialogProductDetails',
  props: {
    show: {
      type: Boolean,
      required: true
    },
    product: {
      type: Object
    }
  },
  setup (props, { emit }) {
    const msg = 'Olá! Tenho interesse neste produto:'
    const { brand } = UseApi()

    const handleClose = () => {
      emit('hideDialog')
    }

    const handleSendWpp = () => {
      const phone = String(brand.value.phone).replace(/\D/g, '')
      const phoneWithCountryCode = phone.startsWith('55') ? phone : `55${phone}`
      const message = `${msg} - ${props.product.name} - ${formatCurrency(props.product.price)}`
      const params = new URLSearchParams({
        phone: phoneWithCountryCode,
        text: message
      })

      openURL(`https://api.whatsapp.com/send?${params.toString()}`)
    }

    return {
      formatCurrency,
      handleClose,
      handleSendWpp,
      brand
    }
  }
})
</script>

<style scoped>
.product-detail-dialog {
  display: flex;
  width: min(940px, 94vw);
  max-width: 94vw;
  max-height: 90vh;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid #e5ebe7;
  border-radius: 20px;
  background: #fff;
  box-shadow: 0 24px 70px rgba(20, 40, 30, 0.22);
}

.product-detail-header {
  display: flex;
  min-height: 78px;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 22px;
}

.product-detail-heading {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 12px;
}

.product-detail-heading-icon {
  display: grid;
  width: 42px;
  height: 42px;
  flex: 0 0 42px;
  place-items: center;
  border-radius: 12px;
  color: #25845b;
  background: #e8f5ed;
}

.product-detail-eyebrow {
  color: #7d8b82;
  font-size: 10px;
  font-weight: 750;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.product-detail-heading h2 {
  margin: 3px 0 0;
  color: #28372f;
  font-size: 16px;
  font-weight: 750;
  line-height: 1.3;
}

.product-detail-close {
  flex: 0 0 auto;
  color: #77847c;
  background: #f3f6f4;
}

.product-detail-content {
  display: grid;
  flex: 1 1 auto;
  min-height: 0;
  grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);
  gap: 28px;
  overflow-y: auto;
  padding: 24px;
}

.product-detail-image-panel {
  position: sticky;
  top: 0;
  display: grid;
  min-width: 0;
  height: min(62vh, 520px);
  min-height: 260px;
  align-self: start;
  place-items: center;
  overflow: hidden;
  border: 1px solid #e6ede8;
  border-radius: 16px;
  background:
    radial-gradient(circle at 50% 40%, rgba(255, 255, 255, 0.95), transparent 65%),
    linear-gradient(145deg, #f3f7f4, #eaf1ec);
}

.product-detail-image {
  width: 100%;
  height: 100%;
  max-height: 100%;
  background: transparent;
}

.product-detail-image-placeholder {
  display: flex;
  width: 100%;
  min-height: 280px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: #8b9b90;
  font-size: 12px;
}

.product-detail-copy {
  min-width: 0;
  padding: 8px 4px 8px 0;
}

.product-detail-label {
  color: #438061;
  background: #edf7f1;
  font-size: 11px;
  font-weight: 700;
}

.product-detail-copy h3 {
  margin: 14px 0 18px;
  color: #26352d;
  font-size: clamp(22px, 3vw, 30px);
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: -0.025em;
  overflow-wrap: anywhere;
}

.product-detail-price {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 15px 17px;
  border: 1px solid #e5eee8;
  border-radius: 13px;
  background: #f7faf8;
}

.product-detail-price-label {
  color: #829087;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.product-detail-price-value {
  color: var(--q-primary);
  font-size: 25px;
  font-weight: 850;
  letter-spacing: -0.03em;
}

.product-detail-description {
  margin-top: 22px;
}

.product-detail-description-title {
  margin-bottom: 9px;
  color: #34443a;
  font-size: 13px;
  font-weight: 750;
}

.product-description-content {
  color: #68766d;
  font-size: 13px;
  line-height: 1.75;
  overflow-wrap: anywhere;
}

.product-description-empty {
  margin: 0;
  color: #829087;
  font-size: 13px;
  line-height: 1.6;
}

.product-detail-actions {
  min-height: 76px;
  flex-wrap: wrap;
  gap: 9px;
  padding: 14px 22px;
  background: #fcfdfc;
}

.product-detail-action-note {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #78877e;
  font-size: 11px;
  font-weight: 600;
}

.product-detail-action-note .q-icon {
  color: #36855e;
}

.product-detail-actions .q-btn {
  min-height: 42px;
  padding: 0 15px;
  border-radius: 10px;
  font-weight: 700;
}

.product-detail-buy {
  box-shadow: 0 7px 16px rgba(44, 156, 106, 0.18);
}

.body--dark .product-detail-dialog {
  border-color: #2b3932;
  background: #19221e;
}

.body--dark .product-detail-heading h2,
.body--dark .product-detail-copy h3,
.body--dark .product-detail-description-title {
  color: #edf5f0;
}

.body--dark .product-detail-eyebrow,
.body--dark .product-detail-action-note,
.body--dark .product-description-content,
.body--dark .product-description-empty {
  color: #9aada2;
}

.body--dark .product-detail-heading-icon,
.body--dark .product-detail-label {
  color: #a9d8bb;
  background: #263a2f;
}

.body--dark .product-detail-close {
  color: #b6c4bc;
  background: #26312b;
}

.body--dark .product-detail-image-panel {
  border-color: #303936;
  background:
    radial-gradient(circle at 50% 40%, rgba(60, 76, 65, 0.55), transparent 65%),
    linear-gradient(145deg, #202b25, #18211c);
}

.body--dark .product-detail-price {
  border-color: #303936;
  background: #202b25;
}

.body--dark .product-detail-price-label {
  color: #9aada2;
}

.body--dark .product-detail-actions {
  background: #151d19;
}

@media (max-width: 599px) {
  .product-detail-dialog {
    width: 100%;
    max-width: 100%;
    height: 100dvh;
    max-height: 100dvh;
    border: 0;
    border-radius: 0;
  }

  .product-detail-header {
    min-height: 68px;
    padding: 12px 16px;
  }

  .product-detail-content {
    grid-template-columns: 1fr;
    gap: 18px;
    padding: 16px;
  }

  .product-detail-image-panel {
    position: static;
    height: min(36vh, 280px);
    min-height: 200px;
    border-radius: 14px;
  }

  .product-detail-image {
    height: 100%;
    max-height: 100%;
  }

  .product-detail-image-placeholder {
    min-height: 200px;
  }

  .product-detail-copy {
    padding: 0;
  }

  .product-detail-copy h3 {
    margin: 10px 0 14px;
    font-size: 23px;
  }

  .product-detail-description {
    margin-top: 17px;
  }

  .product-detail-actions {
    position: sticky;
    bottom: 0;
    flex-wrap: nowrap;
    padding: 12px 16px max(12px, env(safe-area-inset-bottom));
  }

  .product-detail-action-note {
    display: none;
  }

  .product-detail-actions .q-space {
    display: none;
  }

  .product-detail-actions .q-btn {
    flex: 1 1 0;
    min-width: 0;
    padding: 0 10px;
    font-size: 12px;
    white-space: nowrap;
  }
}
</style>
