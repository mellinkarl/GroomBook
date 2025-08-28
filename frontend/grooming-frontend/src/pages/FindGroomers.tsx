import { useState } from 'react';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { useForm, type SubmitHandler } from 'react-hook-form';
import type { LatLngTuple } from 'leaflet';

const schema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  radiusKm: z.coerce.number().min(1).max(50).default(10),
  services: z.string().optional(), // comma-separated e.g. "FULL_GROOM,NAIL_TRIM"
  limit: z.coerce.number().min(1).max(100).default(20),
});
type FormInput = z.input<typeof schema>;
type FormData = z.output<typeof schema>;

type GroomerResult = {
  id: number;
  businessName: string;
  lat: number;
  lng: number;
  distanceKm: number;
  rating: number | null;
};

export default function FindGroomers() {
  const [params, setParams] = useState<FormData | null>(null);

  const { register, handleSubmit, formState: { errors }, setValue } = useForm<FormInput, any, FormData>({
    resolver: zodResolver(schema),  
    defaultValues: { lat: 45.52, lng: -122.67, radiusKm: 10, limit: 20, services: "FULL_GROOM" }
  });

  const onSubmit: SubmitHandler<FormData> = (values) => setParams(values);

  const useMyLocation = () => {
    navigator.geolocation.getCurrentPosition(
      pos => {
        setValue('lat', pos.coords.latitude);
        setValue('lng', pos.coords.longitude);
      },
      () => alert('Unable to access location')
    );
  };

  const { data, isFetching, isError } = useQuery({
    queryKey: ['search', params],
    enabled: !!params,
    queryFn: async () => {
      const resp = await api.get<GroomerResult[]>('/groomers/search', {
        params: {
          lat: params!.lat,
          lng: params!.lng,
          radiusKm: params!.radiusKm,
          limit: params!.limit,
          services: params!.services || undefined,
        }
      });
      return resp.data;
    }
  });

  const center: LatLngTuple = [params?.lat ?? 45.52, params?.lng ?? -122.67];

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">Find Groomers</h1>
          <button type="button" className="text-sm underline" onClick={useMyLocation}>
            Use my location
          </button>
        </div>

        <div>
          <label className="block text-sm">Latitude</label>
          <input className="border rounded px-2 py-1 w-full" {...register('lat')} />
          {errors.lat && <p className="text-red-600 text-xs">{String(errors.lat.message)}</p>}
        </div>
        <div>
          <label className="block text-sm">Longitude</label>
          <input className="border rounded px-2 py-1 w-full" {...register('lng')} />
          {errors.lng && <p className="text-red-600 text-xs">{String(errors.lng.message)}</p>}
        </div>
        <div>
          <label className="block text-sm">Radius (km)</label>
          <input className="border rounded px-2 py-1 w-full" {...register('radiusKm')} />
        </div>
        <div>
          <label className="block text-sm">Services (comma separated)</label>
          <input placeholder="FULL_GROOM,NAIL_TRIM" className="border rounded px-2 py-1 w-full" {...register('services')} />
        </div>
        <div>
          <label className="block text-sm">Limit</label>
          <input className="border rounded px-2 py-1 w-full" {...register('limit')} />
        </div>

        <button type="submit" className="bg-black text-white rounded px-3 py-2 text-sm">
          {isFetching ? 'Searching…' : 'Search'}
        </button>

        {isError && <p className="text-red-600 text-sm">Error fetching results</p>}
      </form>

      {/* Map + results */}
      <div className="space-y-3">
        <div className="h-[420px] md:h-[520px]">
          <MapContainer center={center} zoom={12} className="h-full w-full rounded border">
            <TileLayer
              attribution={'&copy; OpenStreetMap contributors'}
              url={"https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"}
            />
            {data?.map(g => (
              <Marker key={g.id} position={[g.lat, g.lng]}>
                <Popup>
                  <div className="text-sm font-semibold">{g.businessName}</div>
                  <div className="text-xs">Distance: {g.distanceKm.toFixed(1)} km</div>
                  {g.rating != null && <div className="text-xs">Rating: {g.rating.toFixed(1)}</div>}
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        <ul className="divide-y border rounded">
          {data?.map(g => (
            <li key={g.id} className="p-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">{g.businessName}</div>
                  <div className="text-xs text-gray-600">
                    {g.distanceKm.toFixed(1)} km
                    {g.rating != null && <> · {g.rating.toFixed(1)} ★</>}
                  </div>
                </div>
                <div className="text-xs">{g.lat.toFixed(3)}, {g.lng.toFixed(3)}</div>
              </div>
            </li>
          ))}
          {!data?.length && params && !isFetching && (
            <li className="p-3 text-sm text-gray-600">No results.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
