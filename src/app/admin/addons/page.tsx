import { CrudManager } from "@/components/crud-manager";
export default function Addons() {
  return (
    <div className="admin-content">
      <div className="admin-title">
        <div>
          <span className="eyebrow">PACKAGES & EXTRAS</span>
          <h1>Add-ons and extras</h1>
          <p>Optional items shown below public package cards.</p>
        </div>
      </div>
      <CrudManager resource="package_addons" title="Add-ons" />
    </div>
  );
}
