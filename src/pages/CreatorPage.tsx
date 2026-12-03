import { CheckOutlined, CloseOutlined, InboxOutlined } from '@ant-design/icons'
import {
  App,
  Button,
  Card,
  Checkbox,
  Collapse,
  DatePicker,
  Divider,
  Empty,
  Input,
  InputNumber,
  Radio,
  Segmented,
  Select,
  Space,
  Tabs,
  Tag,
  Upload,
} from 'antd'
import type { Dayjs } from 'dayjs'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { formatMoney } from '../lib/format'

type SaleType = 'producto' | 'servicio'
type PaymentMode = 'single' | 'multi'
type ContactMode = 'solicitar' | 'prerellenar'

interface CreatorState {
  saleType: SaleType
  amount: number
  productName: string
  orderNumber: string
  terminal?: string
  paymentType: string
  paymentMode: PaymentMode
  paymentCount: number
  methods: string[]
  expiryEnabled: boolean
  expiry: Dayjs | null
  imageEnabled: boolean
  descriptionEnabled: boolean
  description: string
  contactEnabled: boolean
  contactMode: ContactMode
  askName: boolean
  askPhone: boolean
  askEmail: boolean
  prefillName: string
  prefillPhone: string
  prefillEmail: string
  shippingEnabled: boolean
  billingEnabled: boolean
}

/* Estado inicial igual al de la maqueta 124:10011: contacto en «Solicitar
   información» (nombre marcado), envío y facturación pedidos, avanzada
   colapsada y «varios pagos» con cantidad 1. */
const INITIAL_STATE: CreatorState = {
  saleType: 'producto',
  amount: 0,
  productName: '',
  orderNumber: '',
  paymentType: 'Autorización',
  paymentMode: 'multi',
  paymentCount: 1,
  methods: ['card', 'applepay', 'googlepay', 'paypal'],
  expiryEnabled: false,
  expiry: null,
  imageEnabled: false,
  descriptionEnabled: false,
  description: '',
  contactEnabled: true,
  contactMode: 'solicitar',
  askName: true,
  askPhone: false,
  askEmail: false,
  prefillName: 'Alfonso Vila',
  prefillPhone: '+34 666666666',
  prefillEmail: 'alfonso@ejemplo.com',
  shippingEnabled: true,
  billingEnabled: true,
}

const METHOD_OPTIONS = [
  { value: 'card', label: 'Tarjeta' },
  { value: 'applepay', label: 'Apple Pay' },
  { value: 'googlepay', label: 'Google Pay' },
  { value: 'paypal', label: 'PayPal' },
]

const TERMINAL_OPTIONS = [
  { value: 'principal', label: 'Terminal principal' },
  { value: 'reservas', label: 'Terminal reservas' },
]

const PAYMENT_TYPE_OPTIONS = [
  { value: 'Autorización', label: 'Autorización' },
  { value: 'Preautorización', label: 'Preautorización' },
]

export default function CreatorPage() {
  const navigate = useNavigate()
  const { message } = App.useApp()
  const [state, setState] = useState<CreatorState>(INITIAL_STATE)
  const [sameBilling, setSameBilling] = useState(false)
  const [previewMethod, setPreviewMethod] = useState('card')

  const patch = (next: Partial<CreatorState>) => setState((s) => ({ ...s, ...next }))

  const methodLabel = (value: string) =>
    METHOD_OPTIONS.find((m) => m.value === value)?.label ?? value
  const activeMethod = state.methods.includes(previewMethod)
    ? previewMethod
    : state.methods[0]
  const productLabel = state.saleType === 'producto' ? 'producto' : 'servicio'
  const productTitle =
    state.productName.trim() || `Nombre del ${productLabel}`

  const createLink = () => {
    message.success('Enlace creado')
    navigate('/')
  }

  /* ---------- Columna de configuración ---------- */

  const paymentMethods = (
    <div className="creator-field">
      <span className="creator-field__label">Escoge método de pago</span>
      <Checkbox.Group
        value={state.methods}
        onChange={(values) => patch({ methods: values as string[] })}
      >
        <Space direction="vertical" size={8}>
          {METHOD_OPTIONS.map((method) => (
            <Checkbox key={method.value} value={method.value}>
              {method.label}
            </Checkbox>
          ))}
        </Space>
      </Checkbox.Group>
    </div>
  )

  const contactOptions = state.contactEnabled && (
    <div className="creator-field">
      <Radio.Group
        value={state.contactMode}
        onChange={(event) => patch({ contactMode: event.target.value })}
      >
        <Space direction="vertical" size={8}>
          <Radio value="solicitar">Solicitar información de contacto</Radio>
          <Radio value="prerellenar">Prerellenar información de contacto</Radio>
        </Space>
      </Radio.Group>
      {state.contactMode === 'solicitar' ? (
        <div className="creator-checks">
          <Checkbox
            checked={state.askName}
            onChange={(event) => patch({ askName: event.target.checked })}
          >
            Solicitar nombre
          </Checkbox>
          <Checkbox
            checked={state.askPhone}
            onChange={(event) => patch({ askPhone: event.target.checked })}
          >
            Solicitar teléfono
          </Checkbox>
          <Checkbox
            checked={state.askEmail}
            onChange={(event) => patch({ askEmail: event.target.checked })}
          >
            Solicitar email
          </Checkbox>
        </div>
      ) : (
        <div className="creator-prefill">
          <Input
            value={state.prefillName}
            onChange={(event) => patch({ prefillName: event.target.value })}
            placeholder="Nombre completo"
          />
          <Input
            value={state.prefillPhone}
            onChange={(event) => patch({ prefillPhone: event.target.value })}
            placeholder="Teléfono"
          />
          <Input
            value={state.prefillEmail}
            onChange={(event) => patch({ prefillEmail: event.target.value })}
            placeholder="Email"
          />
        </div>
      )}
    </div>
  )

  const advancedConfig = (
    <div className="creator-advanced">
      <h3 className="creator-section">Configuración del enlace</h3>

      <div className="creator-field">
        <Radio.Group
          value={state.paymentMode}
          onChange={(event) => patch({ paymentMode: event.target.value })}
        >
          <Space direction="vertical" size={8}>
            <Radio value="single">Usar el enlace para un solo pago</Radio>
            <Radio value="multi">Usar el enlace para varios pagos</Radio>
          </Space>
        </Radio.Group>
      </div>

      {state.paymentMode === 'multi' && (
        <div className="creator-field">
          <span className="creator-field__label">Cantidad de pagos</span>
          <InputNumber
            min={1}
            value={state.paymentCount}
            onChange={(value) => patch({ paymentCount: value ?? 1 })}
            style={{ width: '100%' }}
          />
        </div>
      )}

      {paymentMethods}

      <div className="creator-field">
        <Checkbox
          checked={state.expiryEnabled}
          onChange={(event) => patch({ expiryEnabled: event.target.checked })}
        >
          Fecha de caducidad del enlace
        </Checkbox>
        {state.expiryEnabled && (
          <DatePicker
            showTime
            format="DD/MM/YYYY HH:mm"
            value={state.expiry}
            onChange={(value) => patch({ expiry: value })}
            placeholder="Introduce fecha y hora"
            style={{ width: '100%' }}
          />
        )}
      </div>

      <h3 className="creator-section">Información del pedido</h3>

      <div className="creator-field">
        <Checkbox
          checked={state.imageEnabled}
          onChange={(event) => patch({ imageEnabled: event.target.checked })}
        >
          Añadir imagen
        </Checkbox>
        {state.imageEnabled && (
          <Upload.Dragger beforeUpload={() => false} maxCount={1} accept="image/*">
            <p className="ant-upload-drag-icon">
              <InboxOutlined />
            </p>
            <p className="ant-upload-text">
              Arrastra la imagen o haz click para examinar
            </p>
            <p className="ant-upload-hint">(Max 500kb)</p>
          </Upload.Dragger>
        )}
      </div>

      <div className="creator-field">
        <Checkbox
          checked={state.descriptionEnabled}
          onChange={(event) =>
            patch({ descriptionEnabled: event.target.checked })
          }
        >
          Añadir descripción
        </Checkbox>
        {state.descriptionEnabled && (
          <Input.TextArea
            rows={3}
            value={state.description}
            onChange={(event) => patch({ description: event.target.value })}
            placeholder="Introduce descripción del producto / servicio ..."
          />
        )}
      </div>

      <h3 className="creator-section">Contacto, envío y facturación</h3>

      <div className="creator-field">
        <Checkbox
          checked={state.contactEnabled}
          onChange={(event) => patch({ contactEnabled: event.target.checked })}
        >
          Añadir información de contacto
        </Checkbox>
      </div>

      {contactOptions}

      <div className="creator-field">
        <Checkbox
          checked={state.shippingEnabled}
          onChange={(event) => patch({ shippingEnabled: event.target.checked })}
        >
          Solicitar dirección de envío
        </Checkbox>
      </div>

      <div className="creator-field">
        <Checkbox
          checked={state.billingEnabled}
          onChange={(event) => patch({ billingEnabled: event.target.checked })}
        >
          Solicitar dirección de facturación
        </Checkbox>
      </div>
    </div>
  )

  const pageTab = (
    <div className="creator-form">
      <div className="creator-field">
        <span className="creator-field__label">Tipo de venta</span>
        <Segmented
          block
          value={state.saleType}
          onChange={(value) => patch({ saleType: value as SaleType })}
          options={[
            { label: 'Producto', value: 'producto' },
            { label: 'Servicio', value: 'servicio' },
          ]}
        />
      </div>

      <div className="creator-field">
        <span className="creator-field__label">Importe</span>
        <InputNumber
          min={0}
          precision={2}
          decimalSeparator=","
          value={state.amount}
          onChange={(value) => patch({ amount: value ?? 0 })}
          addonAfter="€"
          style={{ width: '100%' }}
        />
      </div>

      <div className="creator-field">
        <span className="creator-field__label">
          Nombre del {productLabel}
        </span>
        <Input
          value={state.productName}
          onChange={(event) => patch({ productName: event.target.value })}
          placeholder="Introduce nombre"
        />
      </div>

      <div className="creator-field">
        <span className="creator-field__label">Nº de pedido</span>
        <Input
          value={state.orderNumber}
          onChange={(event) => patch({ orderNumber: event.target.value })}
          placeholder="Introduce número"
        />
      </div>

      <div className="creator-field">
        <span className="creator-field__label">Terminal</span>
        <Select
          value={state.terminal}
          onChange={(value) => patch({ terminal: value })}
          placeholder="Selecciona terminal"
          options={TERMINAL_OPTIONS}
          style={{ width: '100%' }}
        />
      </div>

      <div className="creator-field">
        <span className="creator-field__label">Tipo de pago</span>
        <Select
          value={state.paymentType}
          onChange={(value) => patch({ paymentType: value })}
          options={PAYMENT_TYPE_OPTIONS}
          style={{ width: '100%' }}
        />
      </div>

      <Collapse
        ghost
        className="creator-collapse"
        expandIconPosition="end"
        items={[
          {
            key: 'advanced',
            label: 'Configuración avanzada',
            children: advancedConfig,
          },
        ]}
      />
    </div>
  )

  /* ---------- Previsualización ---------- */

  const preview = (
    <Card className="creator-preview" styles={{ body: { padding: 24 } }}>
      <div className="creator-preview__amount">{formatMoney(state.amount)}</div>
      <div className="creator-preview__product">
        <Tag>{state.saleType === 'producto' ? 'Producto' : 'Servicio'}</Tag>
        <span
          className={
            state.productName.trim()
              ? 'creator-preview__name'
              : 'creator-preview__name creator-preview__name--empty'
          }
        >
          {productTitle}
        </span>
      </div>
      {state.orderNumber.trim() && (
        <p className="creator-preview__order">Nº Pedido: {state.orderNumber}</p>
      )}
      {state.expiryEnabled && state.expiry && (
        <p className="creator-preview__expiry">
          Enlace válido hasta {state.expiry.format('DD/MM/YYYY HH:mm')}
        </p>
      )}
      {state.imageEnabled && (
        <div className="creator-preview__image">Imagen del {productLabel}</div>
      )}
      {state.descriptionEnabled && (
        <p className="creator-preview__desc">
          {state.description.trim() || 'Descripción del producto o servicio'}
        </p>
      )}

      <section className="creator-preview__section">
        <h4 className="creator-preview__section-title">
          Información de la tarjeta
        </h4>
        {state.methods.length === 0 && (
          <p className="creator-preview__note">
            Selecciona al menos un método de pago en la configuración.
          </p>
        )}
        {state.methods.length > 1 && (
          <Radio.Group
            value={activeMethod}
            onChange={(event) => setPreviewMethod(event.target.value)}
            style={{ marginBottom: 12 }}
          >
            {state.methods.map((value) => (
              <Radio.Button key={value} value={value}>
                {methodLabel(value)}
              </Radio.Button>
            ))}
          </Radio.Group>
        )}
        {activeMethod === 'card' && (
          <div className="creator-preview__stack">
            <Input readOnly value="1234 1234 1234 1234" />
            <div className="creator-preview__row">
              <Input readOnly value="MM / YY" />
              <Input readOnly value="CVC" />
            </div>
          </div>
        )}
        {activeMethod && activeMethod !== 'card' && (
          <p className="creator-preview__note">
            El pago se completará en {methodLabel(activeMethod)}.
          </p>
        )}
      </section>

      {state.contactEnabled && (
        <section className="creator-preview__section">
          <h4 className="creator-preview__section-title">
            Información de contacto
          </h4>
          <div className="creator-preview__stack">
            {state.contactMode === 'solicitar' ? (
              <>
                {state.askName && <Input placeholder="Nombre completo" />}
                {state.askPhone && <Input placeholder="Teléfono" />}
                {state.askEmail && (
                  <>
                    <Input placeholder="Email" />
                    <p className="creator-preview__note">
                      Enviaremos justificante del pago a esta dirección email.
                    </p>
                  </>
                )}
                {!state.askName && !state.askPhone && !state.askEmail && (
                  <p className="creator-preview__note">
                    No se solicitará ningún dato de contacto.
                  </p>
                )}
              </>
            ) : (
              <>
                <Input readOnly value={state.prefillName} />
                <Input readOnly value={state.prefillPhone} />
                <Input readOnly value={state.prefillEmail} />
                <p className="creator-preview__note">
                  Estos datos se prerrellenan en el formulario de pago.
                </p>
              </>
            )}
          </div>
        </section>
      )}

      {state.shippingEnabled && (
        <section className="creator-preview__section">
          <h4 className="creator-preview__section-title">Dirección de envío</h4>
          <div className="creator-preview__stack">
            <Input placeholder="Nombre completo*" />
            <Input placeholder="Dirección*" />
            <Input placeholder="Piso" />
            <Input placeholder="Ciudad*" />
            <Input placeholder="Código postal*" />
          </div>
        </section>
      )}

      {state.billingEnabled && (
        <section className="creator-preview__section">
          <h4 className="creator-preview__section-title">
            Dirección de Facturación
          </h4>
          <Checkbox
            checked={sameBilling}
            onChange={(event) => setSameBilling(event.target.checked)}
          >
            La información de facturación es la misma que la de envío
          </Checkbox>
          {sameBilling ? (
            <p className="creator-preview__note">
              Usaremos la misma dirección que en el envío.
            </p>
          ) : (
            <div className="creator-preview__stack creator-preview__stack--spaced">
              <Input placeholder="Nombre completo*" />
              <Input placeholder="Dirección*" />
              <Input placeholder="Ciudad*" />
              <Input placeholder="Código postal*" />
            </div>
          )}
        </section>
      )}

      <div className="creator-preview__terms">
        <Checkbox>Acepto los términos y condiciones.</Checkbox>
      </div>
      <Button type="primary" block className="creator-preview__pay">
        Pagar {formatMoney(state.amount)}
      </Button>
    </Card>
  )

  return (
    <main className="creator">
      <div className="creator__bar">
        <Button
          type="text"
          icon={<CloseOutlined />}
          aria-label="Cerrar y volver a la lista"
          onClick={() => navigate('/')}
        />
        <Divider type="vertical" />
        <span className="creator__title">Crear enlace de pago</span>
        <span className="creator__bar-spacer" />
        <Button type="primary" icon={<CheckOutlined />} onClick={createLink}>
          Crear enlace
        </Button>
      </div>

      <div className="creator__body">
        <div className="creator__config">
          <Card styles={{ body: { padding: 24 } }}>
            <Tabs
              items={[
                { key: 'pago', label: 'Página de pago', children: pageTab },
                {
                  key: 'despues',
                  label: 'Después del pago',
                  children: (
                    <Empty
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                      description="La configuración posterior al pago llegará en una próxima versión."
                    />
                  ),
                },
              ]}
            />
          </Card>
        </div>

        <div className="creator__preview-col">
          <span className="creator-preview__label">Previsualización</span>
          {preview}
        </div>
      </div>
    </main>
  )
}
