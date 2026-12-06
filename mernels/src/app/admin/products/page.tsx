import { listProducts } from "@/lib/store";
import { OCCASIONS } from "@/lib/seed";
import { assets } from "@/content/assets";
import { ActionForm } from "../ui";
import { saveProduct, saveVariant } from "../actions";

function ProductFields({ p }: { p?: { id: string; name: string; category: string; description: string; asset_id: string; occasions: string[]; active: boolean; allows_greeting: boolean } }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="field"><span>ID</span><input name="id" className="input" defaultValue={p?.id} readOnly={!!p} required pattern="[a-z0-9-]{3,40}" /></label>
      <label className="field"><span>Name</span><input name="name" className="input" defaultValue={p?.name} required /></label>
      <label className="field"><span>Category</span><input name="category" className="input" defaultValue={p?.category ?? "Chocolate cakes"} required /></label>
      <label className="field"><span>Photograph (asset)</span>
        <select name="asset_id" className="input" defaultValue={p?.asset_id ?? "cake-full"}>
          {assets.map((a) => <option key={a.id} value={a.id}>{a.id}</option>)}
        </select></label>
      <label className="field sm:col-span-2"><span>Description</span><textarea name="description" className="input" defaultValue={p?.description} maxLength={400} /></label>
      <fieldset className="sm:col-span-2">
        <legend className="mb-1 text-[0.8125rem] font-bold">Occasions</legend>
        <div className="flex flex-wrap gap-3 text-[0.875rem]">
          {Object.entries(OCCASIONS).map(([k, v]) => (
            <label key={k} className="flex items-center gap-1.5"><input type="checkbox" name="occasions" value={k} defaultChecked={p?.occasions.includes(k)} />{v}</label>
          ))}
        </div>
      </fieldset>
      <label className="flex items-center gap-2 text-[0.875rem]"><input type="checkbox" name="active" defaultChecked={p?.active ?? true} />Shown in the shop</label>
      <label className="flex items-center gap-2 text-[0.875rem]"><input type="checkbox" name="allows_greeting" defaultChecked={p?.allows_greeting ?? true} />Allows a greeting</label>
    </div>
  );
}

export default async function Products() {
  const products = await listProducts({ includeInactive: true });
  return (
    <div className="grid gap-8">
      <h1 className="display text-[2rem] text-choc">Products and sizes</h1>
      {products.map((p) => (
        <section key={p.id} className="grid gap-6 rounded-lg border border-choc/15 bg-white p-5 lg:grid-cols-2">
          <div>
            <h2 className="mb-3 text-[1.125rem] font-bold">{p.name} {!p.active && <span className="text-[0.75rem] text-red">(hidden)</span>}</h2>
            <ActionForm resetKey={JSON.stringify(p)} action={saveProduct} className="grid gap-4"><ProductFields p={p} /></ActionForm>
          </div>
          <div>
            <h3 className="mb-3 text-[0.9375rem] font-bold">Sizes and prices (₱)</h3>
            <div className="grid gap-3">
              {p.variants.map((v) => (
                <ActionForm key={v.id} resetKey={`${v.id}-${v.label}-${v.price_cents}-${v.active}`} action={saveVariant} className="flex flex-wrap items-end gap-2 border-b border-choc/10 pb-3" submit="Save size">
                  <input type="hidden" name="product_id" value={p.id} />
                  <input type="hidden" name="id" value={v.id} />
                  <label className="field flex-1"><span>Label</span><input name="label" className="input !min-h-9 !py-1" defaultValue={v.label} required /></label>
                  <label className="field w-28"><span>Price</span><input name="price" type="number" step="0.01" min="0" className="input !min-h-9 !py-1" defaultValue={v.price_cents / 100} required /></label>
                  <label className="flex items-center gap-1.5 pb-2 text-[0.8125rem]"><input type="checkbox" name="active" defaultChecked={v.active} />Active</label>
                </ActionForm>
              ))}
              <ActionForm resetKey={`new-${p.variants.length}`} action={saveVariant} className="flex flex-wrap items-end gap-2" submit="Add size">
                <input type="hidden" name="product_id" value={p.id} />
                <label className="field flex-1"><span>New size label</span><input name="label" className="input !min-h-9 !py-1" required /></label>
                <label className="field w-28"><span>Price</span><input name="price" type="number" step="0.01" min="0" className="input !min-h-9 !py-1" required /></label>
              </ActionForm>
            </div>
          </div>
        </section>
      ))}
      <section className="rounded-lg border border-dashed border-choc/30 bg-white p-5">
        <h2 className="mb-3 text-[1.125rem] font-bold">Add a cake</h2>
        <ActionForm action={saveProduct} className="grid gap-4" submit="Add cake">
          <input type="hidden" name="is_new" value="1" />
          <ProductFields />
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="field"><span>First size label</span><input name="first_label" className="input" required /></label>
            <label className="field"><span>First size price (₱)</span><input name="first_price" type="number" step="0.01" min="0" className="input" required /></label>
          </div>
        </ActionForm>
      </section>
    </div>
  );
}
