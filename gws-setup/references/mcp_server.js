#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { spawnSync } from "child_process";

const server = new Server(
  { name: "gws-sheets", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

/**
 * Shell out to gws using a safe args array (no shell escaping needed).
 * Returns parsed JSON output.
 */
function runGws(args) {
  const result = spawnSync("gws", args, {
    encoding: "utf8",
    timeout: 30_000,
  });

  if (result.error) {
    throw new Error(`Failed to spawn gws: ${result.error.message}`);
  }
  if (result.status !== 0) {
    throw new Error(
      `gws exited ${result.status}: ${result.stderr || result.stdout}`
    );
  }

  try {
    return JSON.parse(result.stdout);
  } catch {
    return result.stdout.trim();
  }
}

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "sheets_read",
      description:
        "Read values from a Google Sheets range. Returns a 2D array of cell values.",
      inputSchema: {
        type: "object",
        properties: {
          spreadsheet_id: {
            type: "string",
            description:
              "The spreadsheet ID (found in the URL: /spreadsheets/d/SPREADSHEET_ID/)",
          },
          range: {
            type: "string",
            description:
              "A1 notation range, e.g. 'Sheet1!A1:D100' or just 'Sheet1' for the whole sheet",
          },
        },
        required: ["spreadsheet_id", "range"],
      },
    },
    {
      name: "sheets_write",
      description:
        "Write (overwrite) values to a specific range in a Google Sheet.",
      inputSchema: {
        type: "object",
        properties: {
          spreadsheet_id: { type: "string" },
          range: {
            type: "string",
            description: "A1 notation range to write to, e.g. 'Sheet1!A1:B3'",
          },
          values: {
            type: "array",
            description:
              "2D array of values, e.g. [[\"Name\",\"Score\"],[\"Alice\",95]]",
            items: { type: "array" },
          },
        },
        required: ["spreadsheet_id", "range", "values"],
      },
    },
    {
      name: "sheets_append",
      description:
        "Append new rows to the end of data in a Google Sheet (does not overwrite existing rows).",
      inputSchema: {
        type: "object",
        properties: {
          spreadsheet_id: { type: "string" },
          range: {
            type: "string",
            description:
              "Sheet or starting range, e.g. 'Sheet1!A1'. Rows are appended after the last filled row.",
          },
          values: {
            type: "array",
            description:
              "2D array of rows to append, e.g. [[\"Alice\",95],[\"Bob\",88]]",
            items: { type: "array" },
          },
        },
        required: ["spreadsheet_id", "range", "values"],
      },
    },
    {
      name: "sheets_list",
      description: "List all sheets/tabs in a spreadsheet.",
      inputSchema: {
        type: "object",
        properties: {
          spreadsheet_id: { type: "string" },
        },
        required: ["spreadsheet_id"],
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    let result;

    if (name === "sheets_read") {
      result = runGws([
        "sheets", "spreadsheets", "values", "get",
        "--params",
        JSON.stringify({
          spreadsheetId: args.spreadsheet_id,
          range: args.range,
        }),
      ]);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(result.values ?? result, null, 2),
          },
        ],
      };
    }

    if (name === "sheets_write") {
      result = runGws([
        "sheets", "spreadsheets", "values", "update",
        "--params",
        JSON.stringify({
          spreadsheetId: args.spreadsheet_id,
          range: args.range,
          valueInputOption: "USER_ENTERED",
        }),
        "--json",
        JSON.stringify({ values: args.values }),
      ]);
      return {
        content: [
          {
            type: "text",
            text: `Written ${result.updatedRows ?? "?"} rows, ${result.updatedColumns ?? "?"} columns to ${result.updatedRange ?? args.range}.`,
          },
        ],
      };
    }

    if (name === "sheets_append") {
      result = runGws([
        "sheets", "spreadsheets", "values", "append",
        "--params",
        JSON.stringify({
          spreadsheetId: args.spreadsheet_id,
          range: args.range,
          valueInputOption: "USER_ENTERED",
        }),
        "--json",
        JSON.stringify({ values: args.values }),
      ]);
      const updates = result.updates ?? result;
      return {
        content: [
          {
            type: "text",
            text: `Appended ${updates.updatedRows ?? args.values.length} rows to ${updates.updatedRange ?? args.range}.`,
          },
        ],
      };
    }

    if (name === "sheets_list") {
      result = runGws([
        "sheets", "spreadsheets", "get",
        "--params",
        JSON.stringify({ spreadsheetId: args.spreadsheet_id }),
      ]);
      const sheets = (result.sheets ?? []).map((s) => ({
        id: s.properties?.sheetId,
        title: s.properties?.title,
        index: s.properties?.index,
        rowCount: s.properties?.gridProperties?.rowCount,
        columnCount: s.properties?.gridProperties?.columnCount,
      }));
      return {
        content: [{ type: "text", text: JSON.stringify(sheets, null, 2) }],
      };
    }

    throw new Error(`Unknown tool: ${name}`);
  } catch (err) {
    return {
      content: [{ type: "text", text: `Error: ${err.message}` }],
      isError: true,
    };
  }
});

const transport = new StdioServerTransport();
await server.connect(transport);
