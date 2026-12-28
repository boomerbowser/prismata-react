import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { Button } from '../Button/Button.js';
import { CartItem } from '../CartItem/index.js';
import { CartSummary } from '../CartSummary/index.js';
import { CheckoutSteps } from '../CheckoutSteps/index.js';
import { CompareTable } from '../CompareTable/index.js';
import { CouponInput } from '../CouponInput/index.js';
import { DeliveryEstimate } from '../DeliveryEstimate/index.js';
import { DiscountBadge } from '../DiscountBadge/index.js';
import { FilterGroup, FilterPanel } from '../FilterPanel/index.js';
import { OrderSummary } from '../OrderSummary/index.js';
import { PaymentMethod } from '../PaymentMethod/index.js';
import { Price } from '../Price/index.js';
import { PriceRange } from '../PriceRange/index.js';
import { ProductGallery } from '../ProductGallery/index.js';
import { QuantityStepper } from '../QuantityStepper/index.js';
import { Rating } from '../Rating/index.js';
import { RatingSummary } from '../RatingSummary/index.js';
import { RecentlyViewed } from '../RecentlyViewed/index.js';
import { Review } from '../Review/index.js';
import { ShippingSelector } from '../ShippingSelector/index.js';
import { SortSelect } from '../SortSelect/index.js';
import { StockIndicator } from '../StockIndicator/index.js';
import { VariantSelector } from '../VariantSelector/index.js';
import { WishlistButton } from '../WishlistButton/index.js';
import { ProductCard } from './ProductCard.js';

const meta = {
  title: 'Commerce/The board',
  component: ProductCard,
  parameters: {
    docs: { description: { component: 'The category as the baseline draws it, in the board\'s order (09 Commerce). Point at an option for its hover face, or tab to it for its ring.' } },
  },
} satisfies Meta<typeof ProductCard>;

export default meta;
type Story = StoryObj;

const eur = (amount: number) => ({ amount, currency: 'EUR' });
const Row = ({ title, children }: { title: string; children: ReactNode }): React.JSX.Element => (
  <section style={{ display: 'grid', gap: 16 }}>{/* prismata-allow-literal: this page's own layout */}
    <h2 style={{ margin: 0, fontSize: 'var(--pr-text-caption-size)' }}>{title}</h2>
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'start', gap: 32 }}>{children}</div>{/* prismata-allow-literal: as above */}
  </section>
);
const Cell = ({ width = 320, children }: { width?: number; children: ReactNode }): React.JSX.Element => <div style={{ inlineSize: width, maxInlineSize: '100%' }}>{children}</div>;
/* A stand-in for a photograph. */
const Picture = ({ tone = 40, height = '100%' }: { tone?: number; height?: number | string }): React.JSX.Element => (
  <span style={{ display: 'block', blockSize: height, background: `color-mix(in srgb, var(--pr-primary) ${tone}%, var(--pr-primary-soft))` }} />
);
const sizes = [{ value: 's', label: 'S' }, { value: 'm', label: 'M' }, { value: 'l', label: 'L' }, { value: 'xl', label: 'XL', unavailable: 'Sold out' }];
const colours = [{ value: 'navy', label: 'Navy', swatch: '#26406b' }, { value: 'sand', label: 'Sand', swatch: '#d8c3a0' }, { value: 'moss', label: 'Moss', swatch: '#66774f' }]; /* prismata-allow-literal: the products' colours, not the system's */

function Quantity({ start, max }: { start: number; max?: number }): React.JSX.Element {
  const [value, setValue] = useState(start);
  return <QuantityStepper label="Quantity" value={value} onChange={setValue} minValue={1} {...(max === undefined ? {} : { maxValue: max })} />;
}
function Coupon({ start = '', ...props }: { start?: string; applied?: string; error?: string; isApplying?: boolean }): React.JSX.Element {
  const [value, setValue] = useState(start);
  return <CouponInput value={value} onValueChange={setValue} onApply={() => {}} onRemove={() => {}} {...props} />;
}
function Wish({ saved = false, disabled = false }: { saved?: boolean; disabled?: boolean }): React.JSX.Element {
  const [isSaved, setSaved] = useState(saved);
  return <WishlistButton item="Linen shirt" isSaved={isSaved} onChange={setSaved} isDisabled={disabled} iconOnly />;
}
const line = { name: 'Linen shirt', nameText: 'Linen shirt', detail: 'Navy, M', unitPrice: eur(38.4), subtotal: eur(76.8), quantity: 2, onQuantityChange: () => {}, onRemove: () => {}, media: <Picture /> };
const lines = [{ id: 'sub', label: 'Subtotal', amount: eur(76.8) }, { id: 'ship', label: 'Delivery', amount: eur(4.9) }];
const steps = (state: 'current' | 'complete' | 'error' | 'upcoming') => [{ id: 'basket', label: 'Basket', state: 'complete' as const }, { id: 'delivery', label: 'Delivery', state }, { id: 'payment', label: 'Payment', state: 'upcoming' as const }];

export const EveryState: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 48 }}>{/* prismata-allow-literal: this page's own layout */}
      <Row title="Price, price range and discount">
        <Price value={eur(38.4)} /><PriceRange from={eur(24)} to={eur(48)} /><DiscountBadge from={eur(48)} to={eur(38.4)} />
      </Row>
      <Row title="Quantity stepper"><Quantity start={2} /><Quantity start={1} /><Quantity start={3} max={3} /></Row>
      <Row title="Variant selector">
        <VariantSelector label="Size" variants={sizes} defaultValue="m" /><VariantSelector label="Colour" variants={colours} shape="swatch" defaultValue="navy" />
      </Row>
      <Row title="Stock indicator">
        <StockIndicator availability="in-stock" /><StockIndicator availability="low">Only 3 left</StockIndicator><StockIndicator availability="out-of-stock" /><StockIndicator availability="backorder" />
      </Row>
      <Row title="Product card">
        <Cell width={248}><ProductCard name="Linen shirt" href="#linen" price={eur(38.4)} was={eur(48)} media={<Picture height={140} />} availability="in-stock" /></Cell>
        <Cell width={248}><ProductCard name="Linen shirt" href="#linen-2" price={eur(38.4)} media={<Picture height={140} />} availability="out-of-stock" /></Cell>
      </Row>
      <Row title="Product gallery">
        <Cell><ProductGallery label="Linen shirt" media={[30, 55, 80].map((tone, i) => ({ id: String(i), alt: `View ${i + 1}`, thumbnail: <Picture tone={tone} />, full: <Picture tone={tone} /> }))} /></Cell>
      </Row>
      <Row title="Basket line">
        <Cell width={400}><CartItem {...line} /></Cell><Cell width={400}><CartItem {...line} isUpdating /></Cell><Cell width={400}><CartItem {...line} isRemoved onUndo={() => {}} /></Cell>
      </Row>
      <Row title="Basket summary">
        <Cell><CartSummary label="Summary" lines={lines} total={eur(81.7)} action={<Button variant="primary">Checkout</Button>} /></Cell>
        <Cell><CartSummary label="Summary, updating" lines={lines} total={eur(81.7)} isUpdating action={<Button variant="primary" isPending>Updating</Button>} /></Cell>
        <Cell><CartSummary label="Summary, empty" lines={[]} total={eur(0)} empty={<><p style={{ margin: 0 }}>Your basket is empty</p><p style={{ marginBlockEnd: 0 }}>Things you add will show here</p></>} /></Cell>
      </Row>
      <Row title="Coupon"><Cell width={360}><Coupon /></Cell><Cell width={360}><Coupon applied="SPRING20" /></Cell><Cell width={360}><Coupon start="WINTER" error="This code has expired" /></Cell><Cell width={360}><Coupon start="SPRING20" isApplying /></Cell></Row>
      <Row title="Checkout steps">{(['current', 'complete', 'error', 'upcoming'] as const).map((state) => <CheckoutSteps key={state} aria-label={`Checkout, ${state}`} steps={steps(state)} />)}</Row>
      <Row title="Payment and delivery">
        <Cell width={360}><PaymentMethod defaultValue="visa" methods={[{ value: 'visa', label: 'Visa ending 4242', detail: 'Expires 08/27' }, { value: 'bank', label: 'Bank transfer', detail: 'Two working days' }]} newMethodValue="new" newMethodLabel="Add a card" /></Cell>
        <Cell width={360}><ShippingSelector defaultValue="standard" options={[{ value: 'standard', label: 'Standard', estimate: '3 to 5 days', price: eur(4.9) }, { value: 'express', label: 'Express', estimate: 'Tomorrow', price: eur(9.9) }]} /></Cell>
      </Row>
      <Row title="Order summary">{(['pending', 'shipped', 'delivered', 'cancelled'] as const).map((state) => <Cell key={state}><OrderSummary reference={`Order 10${state.length}`} referenceText={`Order 10${state.length}`} state={state} placed="Placed 12 March" /></Cell>)}</Row>
      <Row title="Delivery estimate"><DeliveryEstimate on={new Date(2026, 2, 14)} /><DeliveryEstimate loading /><DeliveryEstimate /></Row>
      <Row title="Wishlist"><Wish /><Wish saved /><Wish disabled /></Row>
      <Row title="Reviews">
        <Cell width={360}><Review rating={<Rating label="Rating" value={4} isReadOnly />} author="Ana" date="12 March" badge="Verified buyer">Light, well cut, and it washes without losing its shape.</Review></Cell>
        <Cell width={360}><RatingSummary average={4.3} count={128} distribution={[70, 32, 14, 8, 4]} /></Cell><Cell width={360}><RatingSummary label="Ratings, none yet" count={0} /></Cell>
      </Row>
      <Row title="Filters and sorting">
        <Cell><FilterPanel label="Filters"><FilterGroup label="Size"><Button>S</Button><Button>M</Button><Button>L</Button></FilterGroup><FilterGroup label="Colour" isLoading><Button>Navy</Button><Button>Sand</Button></FilterGroup></FilterPanel></Cell>
        <Cell><FilterPanel label="Filters, applied" applied={[{ id: 'm', label: 'Size M' }, { id: 'navy', label: 'Navy' }]} onRemove={() => {}} onClearAll={() => {}}><FilterGroup label="Size"><Button>S</Button><Button>M</Button></FilterGroup></FilterPanel></Cell>
        <Cell width={240}><SortSelect defaultValue="popular" options={[{ value: 'popular', label: 'Popular' }, { value: 'price', label: 'Price' }]} /></Cell>
      </Row>
      <Row title="Compare"><Cell width={560}><CompareTable label="Shirts" products={[{ id: 'a', label: 'Linen' }, { id: 'b', label: 'Oxford' }]} attributes={[{ id: 'fabric', label: 'Fabric', values: ['Linen', 'Cotton'] }, { id: 'fit', label: 'Fit', values: ['Regular', 'Regular'] }]} /></Cell></Row>
      <Row title="Recently viewed">
        <Cell width={420}><RecentlyViewed label="Recently viewed" count={4}>{['Overshirt', 'Tote bag', 'Cap', 'Scarf'].map((name, i) => <ProductCard key={name} name={name} href={`#${name}`} price={eur(19 + i * 6)} media={<Picture tone={30 + i * 15} height={88} />} />)}</RecentlyViewed></Cell>
        <Cell width={420}><RecentlyViewed label="Recently viewed, empty" count={0}>{null}</RecentlyViewed></Cell>
      </Row>
    </div>
  ),
};
