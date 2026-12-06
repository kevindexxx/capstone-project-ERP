import {
  CUSTOMER_SEGMENTS,
  DELIVERY_METHODS,
  MATERIAL_SOURCES,
  ORDER_CHANNELS,
} from "@/constants/orderOptions";
import { formatDateInput } from "@/utils/formatters";

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function toCleanString(value) {
  if (typeof value !== "string") return "";
  return value.trim();
}

function isValidIsoDate(value) {
  const text = toCleanString(value);
  if (!ISO_DATE_PATTERN.test(text)) return false;

  const parsed = new Date(`${text}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === text;
}

function toSafeIsoDate(value) {
  if (!value) return "";

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (isValidIsoDate(trimmed)) return trimmed;

    const datePrefix = trimmed.slice(0, 10);
    if (trimmed.length > 10 && isValidIsoDate(datePrefix)) {
      const parsed = new Date(trimmed);
      if (!Number.isNaN(parsed.getTime())) {
        return formatDateInput(parsed);
      }
    }
    return "";
  }

  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return formatDateInput(value);
  }

  return "";
}

function validateEnumValue(value, allowedOptions) {
  const text = toCleanString(value);
  if (!text) return "";
  return allowedOptions.includes(text) ? text : "";
}

function parsePositiveInteger(value) {
  if (value === null || value === undefined || value === "") return null;
  const numeric = Number(value);
  if (!Number.isFinite(numeric) || !Number.isInteger(numeric) || numeric < 1) {
    return null;
  }
  return numeric;
}

function parseUnitPrice(value) {
  if (value === null || value === undefined || value === "") return null;
  const numeric = Number(value);
  if (!Number.isFinite(numeric) || numeric < 0) return null;
  return Math.round((numeric + Number.EPSILON) * 100) / 100;
}

function normalizeSizeBreakdown(value) {
  let source = value;

  if (typeof source === "string") {
    const trimmed = source.trim();
    if (!trimmed) return {};
    try {
      source = JSON.parse(trimmed);
    } catch {
      return {};
    }
  }

  if (!source || typeof source !== "object" || Array.isArray(source)) {
    return {};
  }

  return Object.entries(source).reduce((result, [rawSize, rawQty]) => {
    const size = toCleanString(rawSize);
    if (!size) return result;

    if (rawQty === null || rawQty === undefined || rawQty === "") {
      return result;
    }

    const numeric = Number(rawQty);
    if (Number.isFinite(numeric) && Number.isInteger(numeric) && numeric >= 0) {
      result[size] = numeric;
    }
    return result;
  }, {});
}

function normalizeMissingFieldPath(field) {
  const text = toCleanString(field);
  if (!text) return "";
  // Normalisasi notasi array seperti "items[0].unit_price" -> "items.0.unit_price"
  return text.replace(/\[(\d+)\]/g, ".$1");
}

export function createEmptyAiOrderItem() {
  return {
    product_type: "",
    material_source: "",
    quantity: "",
    unit_price: "",
    color: "",
    size_breakdown: {},
    item_notes: "",
  };
}

/**
 * Memetakan hasil ekstraksi AI (`extracted_draft` + `missing_fields`) ke
 * struktur nilai default `OrderForm.jsx` secara defensif.
 *
 * Aturan utama:
 * - Nilai enum (`customer_segment`, `order_channel`, `delivery_method`,
 *   `material_source`) divalidasi terhadap konstanta di `orderOptions.js`.
 *   Jika `null`, kosong, atau di luar enum, nilainya diset `""` dan field
 *   dimasukkan ke `highlightedFields` agar PIC wajib memeriksanya.
 * - Nilai numerik (`quantity`, `unit_price`) aman terhadap `null`/`NaN`.
 * - Jika `items` kosong atau bukan array, disediakan minimal 1 baris item
 *   kosong agar `useFieldArray` tetap valid.
 *
 * @param {object|null|undefined} extractedDraft - Objek `data.extracted_draft` dari backend
 * @param {Array<string>} [missingFields=[]] - Daftar field yang belum ditemukan AI
 * @returns {{ formValues: object, highlightedFields: Array<string> }}
 */
export function mapAiDraftToOrderForm(extractedDraft, missingFields = []) {
  const draft =
    extractedDraft && typeof extractedDraft === "object" && !Array.isArray(extractedDraft)
      ? extractedDraft
      : {};

  const highlightedSet = new Set();
  const markHighlight = (fieldPath) => {
    const normalized = normalizeMissingFieldPath(fieldPath);
    if (normalized) highlightedSet.add(normalized);
  };

  // Gabungkan missing_fields dari argumen dan dari dalam objek draft.
  const combinedMissing = [
    ...(Array.isArray(draft.missing_fields) ? draft.missing_fields : []),
    ...(Array.isArray(missingFields) ? missingFields : []),
  ];
  combinedMissing.forEach(markHighlight);

  const customerName = toCleanString(draft.customer_name);
  if (!customerName) markHighlight("customer_name");

  const customerContact = toCleanString(draft.customer_contact);
  if (!customerContact) markHighlight("customer_contact");

  const customerSegment = validateEnumValue(
    draft.customer_segment,
    CUSTOMER_SEGMENTS,
  );
  if (!customerSegment) markHighlight("customer_segment");

  const orderChannel = validateEnumValue(draft.order_channel, ORDER_CHANNELS);
  if (!orderChannel) markHighlight("order_channel");

  const deliveryMethod = validateEnumValue(
    draft.delivery_method,
    DELIVERY_METHODS,
  );
  if (!deliveryMethod) markHighlight("delivery_method");

  const orderDate = toSafeIsoDate(draft.order_date) || formatDateInput(new Date());

  const deadlineDate = toSafeIsoDate(draft.deadline_date);
  if (!deadlineDate) markHighlight("deadline_date");

  const notes = toCleanString(draft.notes);

  const rawItems = Array.isArray(draft.items)
    ? draft.items.filter((item) => item && typeof item === "object")
    : [];

  let items;
  if (rawItems.length === 0) {
    items = [createEmptyAiOrderItem()];
    markHighlight("items");
    markHighlight("items.0.product_type");
    markHighlight("items.0.material_source");
    markHighlight("items.0.quantity");
    markHighlight("items.0.unit_price");
  } else {
    items = rawItems.map((rawItem, index) => {
      const productType = toCleanString(rawItem.product_type);
      if (!productType) markHighlight(`items.${index}.product_type`);

      const materialSource = validateEnumValue(
        rawItem.material_source,
        MATERIAL_SOURCES,
      );
      if (!materialSource) markHighlight(`items.${index}.material_source`);

      const quantity = parsePositiveInteger(rawItem.quantity);
      if (quantity === null) markHighlight(`items.${index}.quantity`);

      const unitPrice = parseUnitPrice(rawItem.unit_price);
      if (unitPrice === null) markHighlight(`items.${index}.unit_price`);

      const color = toCleanString(rawItem.color);
      const sizeBreakdown = normalizeSizeBreakdown(rawItem.size_breakdown);
      const itemNotes = toCleanString(rawItem.item_notes);

      const sizeValues = Object.values(sizeBreakdown);
      if (sizeValues.length > 0 && quantity !== null) {
        const sizeTotal = sizeValues.reduce((sum, count) => sum + count, 0);
        if (sizeTotal !== quantity) {
          markHighlight(`items.${index}.size_breakdown`);
        }
      }

      return {
        product_type: productType,
        material_source: materialSource,
        quantity: quantity ?? "",
        unit_price: unitPrice ?? "",
        color,
        size_breakdown: sizeBreakdown,
        item_notes: itemNotes,
      };
    });
  }

  return {
    formValues: {
      customer_name: customerName,
      customer_contact: customerContact,
      customer_segment: customerSegment,
      order_channel: orderChannel,
      order_date: orderDate,
      deadline_date: deadlineDate,
      delivery_method: deliveryMethod,
      notes,
      items,
    },
    highlightedFields: Array.from(highlightedSet),
  };
}

export default mapAiDraftToOrderForm;
