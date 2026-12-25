import { Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import { About } from './pages/About'
import { Bag } from './pages/Bag'
import { Breeds } from './pages/Breeds'
import { Checkout } from './pages/Checkout'
import { Contact } from './pages/Contact'
import { Eggs } from './pages/Eggs'
import { Home } from './pages/Home'
import { Mixer } from './pages/Mixer'
import { NotFound } from './pages/NotFound'
import { Planner } from './pages/Planner'
import { Product } from './pages/Product'
import { Rings } from './pages/Rings'
import { Shop } from './pages/Shop'
import { Wishlist } from './pages/Wishlist'

export const App = () => (
  <Routes>
    <Route element={<Layout />}>
      <Route index element={<Home />} />
      <Route path="shop" element={<Shop />} />
      <Route path="products/:slug" element={<Product />} />
      <Route path="mixer" element={<Mixer />} />
      <Route path="planner" element={<Planner />} />
      <Route path="rings" element={<Rings />} />
      <Route path="eggs" element={<Eggs />} />
      <Route path="breeds" element={<Breeds />} />
      <Route path="wishlist" element={<Wishlist />} />
      <Route path="bag" element={<Bag />} />
      <Route path="checkout" element={<Checkout />} />
      <Route path="about" element={<About />} />
      <Route path="contact" element={<Contact />} />
      <Route path="*" element={<NotFound />} />
    </Route>
  </Routes>
)
