import { createFileRoute } from "@tanstack/react-router";
import QRCode from "qrcode";

// Mirrors the legacy explorer's /qr/<hash> endpoint: returns an SVG QR code
// so wallets and integrations that hot-linked <img src="/qr/..."> keep
// working when they flip DNS over to this explorer.
export const Route = createFileRoute("/qr/$hash")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        if (new TextEncoder().encode(params.hash).length > 1024) {
          return Response.json(
            { error: "QR value must be at most 1024 UTF-8 bytes." },
            { status: 400 },
          );
        }
        try {
          const svg = await QRCode.toString(params.hash, {
            type: "svg",
            margin: 1,
            width: 300,
            errorCorrectionLevel: "M",
          });
          return new Response(svg, {
            status: 200,
            headers: {
              "content-type": "image/svg+xml; charset=utf-8",
              "cache-control": "public, max-age=86400",
              "access-control-allow-origin": "*",
            },
          });
        } catch {
          return Response.json(
            { error: "This value could not be encoded as a QR code." },
            { status: 400 },
          );
        }
      },
    },
  },
});
