import { useCallback, useEffect, useState } from 'react';
import { Linking } from 'react-native';
import axios from 'axios';

const API = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1';

export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  url: string;
  imageUrl?: string;
}

export function useProducts(token: string | null, speciesId?: string) {
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const headers = token ? { Authorization: `Bearer ${token}` } : undefined;

  useEffect(() => {
    let alive = true;
    const path = speciesId ? `/products/species/${speciesId}` : '/products/recommendations';
    axios
      .get(API + path, { headers })
      .then((r) => alive && setItems(r.data.data))
      .catch(() => alive && setError('Could not load products'))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [token, speciesId]);

  const onProductPress = useCallback(
    async (p: Product) => {
      try {
        const r = await axios.post(`${API}/products/${p._id}/click`, null, { headers });
        await Linking.openURL(r.data.data.url);
      } catch {
        await Linking.openURL(p.url);
      }
    },
    [token]
  );

  const onProductDismiss = useCallback(
    async (p: Product) => {
      setItems((cur) => cur.filter((x) => x._id !== p._id));
      await axios.post(`${API}/products/${p._id}/dismiss`, null, { headers }).catch(() => {});
    },
    [token]
  );

  return { items, loading, error, onProductPress, onProductDismiss };
}
