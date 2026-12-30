import { DISCOVERY_CACHE_CONTROL, SITE_URL } from "@/lib/agent-readiness";

export const dynamic = "force-static";

const openapi = {
  openapi: "3.1.0",
  info: {
    title: "Court Finder API",
    version: "1.0.0",
    description:
      "Court locations, booking links and travel estimates for Court Finder.",
    license: {
      name: "ISC",
    },
  },
  servers: [{ url: SITE_URL }],
  tags: [
    { name: "Availability" },
    { name: "Travel" },
    { name: "Health" },
  ],
  paths: {
    "/api/health": {
      get: {
        tags: ["Health"],
        summary: "Check service health.",
        responses: {
          "200": {
            description: "Service status.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/HealthResponse" },
              },
            },
          },
        },
      },
    },
    "/api/courts": {
      get: {
        tags: ["Availability"],
        summary: "List public court metadata.",
        description:
          "Berlin: tennis or padel venues with booking.url and external availability. San Francisco and Mountain View: tennis or pickleball metadata with slotsPending:true. No authentication required. Live slots are not returned by this endpoint.",

        parameters: [
          {
            name: "sport",
            in: "query",
            schema: { type: "string", enum: ["tennis", "pickleball", "padel"] },
            required: false,
          },
          {
            name: "city",
            in: "query",
            schema: { type: "string", enum: ["sf", "mountain-view", "berlin"] },
            required: false,
          },
        ],
        responses: {
          "200": {
            description: "Court availability response.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/CourtsResponse" },
              },
            },
          },
          "400": {
            description: "The requested sport or city is not supported.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["error"],
                  properties: {
                    error: {
                      type: "string",
                      enum: [
                        "Invalid 'sport' parameter",
                        "Invalid 'city' parameter",
                      ],
                    },
                  },
                },
              },
            },
          },
          "502": {
            description:
              "An upstream availability request failed; no partial availability is returned. Clients and agents should honor Retry-After (typically 60s) and avoid tight retry loops. Error responses may be briefly cached at the edge to absorb retry storms.",
            headers: {
              "Retry-After": {
                schema: { type: "integer" },
                description: "Seconds to wait before retrying.",
              },
            },
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["error"],
                  properties: {
                    error: { type: "string" },
                    retryAfterSeconds: { type: "integer", example: 60 },
                  },
                },
              },
            },
          },
        },
      },
    },
    "/api/berlin-times": {
      get: {
        tags: ["Availability"],
        summary: "Check today's indoor openings at Sportcenter Wittenau only.",
        description: "Berlin local time. Tennis: 60 minutes. Paid table tennis: 45 minutes. No outdoor table data. Recheck with the club before booking.",
        parameters: [{ name: "sport", in: "query", required: true, schema: { type: "string", enum: ["tennis", "ping-pong"] } }],
        responses: {
          "200": {
            description: "Listed future start times, not reservations. Discard after two minutes or at midnight in Berlin.",
            content: { "application/json": { schema: {
              type: "object", required: ["checkedAt", "starts"],
              properties: {
                checkedAt: { type: "integer", description: "Unix time in milliseconds" },
                starts: { type: "array", uniqueItems: true, items: { type: "string", example: "18:15" } },
              },
            } } },
          },
          "400": { description: "Missing or unsupported sport." },
          "502": { description: "Could not verify the calendar. Availability is unknown." },
        },
      },
    },
    "/api/directions": {
      get: {
        tags: ["Travel"],
        summary: "Estimate travel times to court locations.",
        parameters: [
          {
            name: "origin",
            in: "query",
            description: "Origin coordinate as lat,lng. Defaults to the app city center.",
            schema: { type: "string", examples: ["37.7599,-122.4148"] },
          },
          {
            name: "locations",
            in: "query",
            required: true,
            description:
              "Pipe-delimited entries in the form id:lat,lng. The server caps fan-out at 50 locations.",
            schema: {
              type: "string",
              examples: ["dolores:37.7599,-122.4270|alice:37.7780,-122.4350"],
            },
          },
        ],
        responses: {
          "200": {
            description: "Walking, driving, and transit URL estimates.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/DirectionsResponse" },
              },
            },
          },
          "400": { description: "Missing or invalid locations parameter." },
          "500": { description: "Mapbox token is not configured." },
        },
      },
    },
  },
  components: {
    schemas: {
      HealthResponse: {
        type: "object",
        required: ["status", "timestamp", "runtime"],
        properties: {
          status: { type: "string", enum: ["ok"] },
          timestamp: { type: "string", format: "date-time" },
          runtime: { type: "string", enum: ["edge", "node"] },
        },
      },
      CourtsResponse: {
        type: "object",
        required: ["sport", "city", "fetchedAt", "courts", "slotsPending"],
        properties: {
          sport: { type: "string", enum: ["tennis", "pickleball", "padel"] },
          city: { type: "string", enum: ["sf", "mountain-view", "berlin"] },
          fetchedAt: { type: "string", format: "date-time" },
          slotsPending: {
            type: "boolean",
            description:
              "True for rec.us; false for Berlin, where this endpoint only links to venue calendars.",
          },
          courts: {
            type: "array",
            items: { $ref: "#/components/schemas/Location" },
          },
        },
      },
      Location: {
        type: "object",
        required: [
          "id",
          "name",
          "lat",
          "lng",
          "address",
          "courts",
          "totalSlotsToday",
          "totalSlotsWeek",
          "availabilityStatus",
        ],
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          lat: { type: "number" },
          lng: { type: "number" },
          address: { type: "string" },
          courts: {
            type: "array",
            items: { $ref: "#/components/schemas/Court" },
          },
          totalSlotsToday: { type: "number" },
          totalSlotsWeek: { type: "number" },
          availabilityStatus: {
            type: "string",
            enum: ["available", "later", "full", "external"],
          },
          booking: {
            type: "object",
            description: "For external venues use this calendar. Empty courts and zero totals do not indicate availability.",
            required: ["provider", "url", "setting", "courtCount"],
            properties: {
              provider: { type: "string" },
              url: { type: "string", format: "uri" },
              setting: { type: "string" },
              appRequired: { type: "boolean", description: "Booking requires the venue’s app." },
              courtCount: { type: "integer", minimum: 1, description: "Listed seasonal courts, not current openings." },
              indoorCount: { type: "integer", minimum: 1, description: "Indoor subset for mixed venues." },
            },
          },
        },
      },
      Court: {
        type: "object",
        required: ["id", "sportId", "availableSlots"],
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          sportId: { type: "string" },
          availableSlots: {
            type: "array",
            description: "Empty in API responses; filled in by the browser app.",
            items: { $ref: "#/components/schemas/Slot" },
          },
        },
      },
      Slot: {
        type: "object",
        required: ["date", "weather"],
        properties: {
          date: { type: "string" },
          startTime: { type: "string" },
          endTime: { type: "string" },
          price: { type: "number" },
          weather: {
            type: ["object", "null"],
            additionalProperties: true,
          },
        },
      },
      DirectionsResponse: {
        type: "object",
        required: ["travelTimes"],
        properties: {
          travelTimes: {
            type: "array",
            items: {
              type: "object",
              required: ["locationId", "walking", "driving", "transitUrl"],
              properties: {
                locationId: { type: "string" },
                walking: { $ref: "#/components/schemas/TravelMode" },
                driving: { $ref: "#/components/schemas/TravelMode" },
                transitUrl: { type: "string", format: "uri" },
              },
            },
          },
        },
      },
      TravelMode: {
        type: ["object", "null"],
        required: ["durationMinutes", "distanceMeters"],
        properties: {
          durationMinutes: { type: "number" },
          distanceMeters: { type: "number" },
        },
      },
    },
  },
};

export function GET() {
  return Response.json(openapi, {
    headers: {
      "Content-Type": "application/vnd.oai.openapi+json; charset=utf-8",
      "Cache-Control": DISCOVERY_CACHE_CONTROL,
    },
  });
}
