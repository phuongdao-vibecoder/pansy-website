import type { NavbarProps } from "sanity";
import soleilFarmLogo from "./logos/soleil-farm-logo.webp";

/**
 * Studio top bar with Pansy branding: the Soleil Farm logo on a white tile at the far left, then
 * Sanity's own navbar (Pansy logo as the workspace icon, workspace menu, tools, search, user menu).
 * Colours and states: studio.css ("Top bar").
 */
export function PansyNavbar(props: NavbarProps) {
  return (
    <div className="pansy-navbar">
      <div className="pansy-navbar__org">
        <img src={soleilFarmLogo} alt="Soleil Farm" width={2000} height={1429} />
      </div>
      <div className="pansy-navbar__default">{props.renderDefault(props)}</div>
    </div>
  );
}
