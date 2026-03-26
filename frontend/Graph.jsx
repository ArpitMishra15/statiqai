import axios from "axios";
import ForceGraph from "force-graph";
import { useCallback, useEffect, useRef, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";
const DEFAULT_GRAPH = {
  links: [],
  nodes: [],
};
const ENTITY_TITLES = {
  accounting: "Journal Entry",
  billing: "Billing Document",
  billing_cancellation: "Billing Cancellation",
  billing_item: "Billing Item",
  business_partner: "Business Partner",
  business_partner_address: "Partner Address",
  customer_company_assignment: "Customer Company",
  customer_sales_area_assignment: "Customer Sales Area",
  delivery: "Outbound Delivery",
  delivery_item: "Delivery Item",
  payment: "Payment",
  plant: "Plant",
  product: "Product",
  product_description: "Product Description",
  product_plant: "Product Plant",
  product_storage_location: "Storage Location",
  sales_order: "Sales Order",
  sales_order_item: "Sales Order Item",
  sales_order_schedule_line: "Schedule Line",
};
const PROCESS_LEVELS = {
  business_partner: 0,
  business_partner_address: 1,
  customer_company_assignment: 1,
  plant: 1,
  product: 1,
  customer_sales_area_assignment: 2,
  product_description: 2,
  product_plant: 2,
  sales_order: 3,
  sales_order_item: 4,
  delivery: 5,
  product_storage_location: 5,
  sales_order_schedule_line: 5,
  delivery_item: 6,
  billing: 7,
  billing_cancellation: 8,
  billing_item: 8,
  accounting: 9,
  payment: 10,
};
const MAX_VISIBLE_DETAIL_ENTRIES = 8;
const NODE_COLORS = {
  accounting: "#5b21b6",
  billing: "#e11d48",
  billing_cancellation: "#f97316",
  billing_item: "#fb7185",
  business_partner: "#111827",
  business_partner_address: "#475467",
  customer_company_assignment: "#64748b",
  customer_sales_area_assignment: "#94a3b8",
  delivery: "#0f766e",
  delivery_item: "#2dd4bf",
  payment: "#16a34a",
  plant: "#0f766e",
  product: "#b45309",
  product_description: "#f59e0b",
  product_plant: "#65a30d",
  product_storage_location: "#84cc16",
  sales_order: "#2563eb",
  sales_order_item: "#60a5fa",
  sales_order_schedule_line: "#bfdbfe",
};
const PRIORITY_FIELDS = {
  accounting: [
    "companyCode",
    "fiscalYear",
    "accountingDocument",
    "glAccount",
    "referenceDocument",
    "costCenter",
    "profitCenter",
    "transactionCurrency",
    "amountInTransactionCurrency",
    "companyCodeCurrency",
    "amountInCompanyCodeCurrency",
    "postingDate",
    "documentDate",
    "accountingDocumentType",
    "accountingDocumentItem",
    "customer",
    "clearingAccountingDocument",
  ],
  billing: [
    "billingDocument",
    "billingDocumentType",
    "accountingDocument",
    "soldToParty",
    "totalNetAmount",
    "transactionCurrency",
    "billingDocumentDate",
    "companyCode",
    "fiscalYear",
  ],
  billing_cancellation: [
    "billingDocument",
    "billingDocumentIsCancelled",
    "billingDocumentDate",
    "accountingDocument",
    "soldToParty",
    "totalNetAmount",
    "transactionCurrency",
  ],
  billing_item: [
    "billingDocument",
    "billingDocumentItem",
    "material",
    "billingQuantity",
    "billingQuantityUnit",
    "netAmount",
    "transactionCurrency",
    "referenceSdDocument",
    "referenceSdDocumentItem",
  ],
  business_partner: [
    "businessPartner",
    "customer",
    "businessPartnerName",
    "businessPartnerFullName",
    "businessPartnerCategory",
    "businessPartnerGrouping",
    "creationDate",
    "lastChangeDate",
  ],
  business_partner_address: [
    "businessPartner",
    "addressId",
    "streetName",
    "cityName",
    "region",
    "postalCode",
    "country",
    "validityStartDate",
    "validityEndDate",
  ],
  customer_company_assignment: [
    "customer",
    "companyCode",
    "customerAccountGroup",
    "reconciliationAccount",
    "paymentTerms",
    "paymentMethodsList",
    "paymentBlockingReason",
  ],
  customer_sales_area_assignment: [
    "customer",
    "salesOrganization",
    "distributionChannel",
    "division",
    "currency",
    "customerPaymentTerms",
    "incotermsClassification",
    "incotermsLocation1",
    "supplyingPlant",
  ],
  delivery: [
    "deliveryDocument",
    "shippingPoint",
    "creationDate",
    "overallGoodsMovementStatus",
    "overallPickingStatus",
    "actualGoodsMovementDate",
  ],
  delivery_item: [
    "deliveryDocument",
    "deliveryDocumentItem",
    "referenceSdDocument",
    "referenceSdDocumentItem",
    "plant",
    "storageLocation",
    "actualDeliveryQuantity",
    "deliveryQuantityUnit",
  ],
  payment: [
    "clearingAccountingDocument",
    "accountingDocument",
    "customer",
    "amountInTransactionCurrency",
    "transactionCurrency",
    "postingDate",
    "documentDate",
    "glAccount",
  ],
  plant: [
    "plant",
    "plantName",
    "salesOrganization",
    "distributionChannel",
    "division",
    "valuationArea",
    "addressId",
  ],
  product: [
    "product",
    "productOldId",
    "productType",
    "productGroup",
    "baseUnit",
    "division",
    "creationDate",
    "lastChangeDate",
  ],
  product_description: [
    "product",
    "language",
    "productDescription",
  ],
  product_plant: [
    "product",
    "plant",
    "profitCenter",
    "mrpType",
    "availabilityCheckType",
    "countryOfOrigin",
    "regionOfOrigin",
  ],
  product_storage_location: [
    "product",
    "plant",
    "storageLocation",
    "physicalInventoryBlockInd",
    "dateOfLastPostedCntUnRstrcdStk",
  ],
  sales_order: [
    "salesOrder",
    "salesOrderType",
    "soldToParty",
    "totalNetAmount",
    "transactionCurrency",
    "creationDate",
    "requestedDeliveryDate",
    "salesOrganization",
    "distributionChannel",
  ],
  sales_order_item: [
    "salesOrder",
    "salesOrderItem",
    "material",
    "requestedQuantity",
    "requestedQuantityUnit",
    "netAmount",
    "transactionCurrency",
    "productionPlant",
    "storageLocation",
  ],
  sales_order_schedule_line: [
    "salesOrder",
    "salesOrderItem",
    "scheduleLine",
    "confirmedDeliveryDate",
    "orderQuantityUnit",
    "confdOrderQtyByMatlAvailCheck",
  ],
};

function normalizeLink(link) {
  const source = typeof link.source === "object" ? link.source.id : link.source;
  const target = typeof link.target === "object" ? link.target.id : link.target;

  return {
    source,
    target,
  };
}

function linkKey(link) {
  return `${link.source}->${link.target}`;
}

function mergeGraphData(currentGraph, incomingGraph) {
  const nodeMap = new Map(currentGraph.nodes.map((node) => [node.id, node]));
  const linkMap = new Map(
    currentGraph.links.map((link) => [linkKey(normalizeLink(link)), normalizeLink(link)])
  );

  for (const node of incomingGraph.nodes || []) {
    nodeMap.set(node.id, {
      ...nodeMap.get(node.id),
      ...node,
      details: {
        ...(nodeMap.get(node.id)?.details || {}),
        ...(node.details || {}),
      },
    });
  }

  for (const link of incomingGraph.links || []) {
    const normalizedLink = normalizeLink(link);
    linkMap.set(linkKey(normalizedLink), normalizedLink);
  }

  return {
    links: [...linkMap.values()],
    nodes: [...nodeMap.values()],
  };
}

function nodeColor(type) {
  return NODE_COLORS[type] || "#8c97a6";
}

function formatFieldLabel(field) {
  return field
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/_/g, " ")
    .replace(/\bgl\b/gi, "GL")
    .replace(/\bid\b/gi, "ID")
    .trim();
}

function formatFieldValue(value) {
  if (typeof value !== "string") {
    return String(value);
  }

  if (value.startsWith("{") && value.endsWith("}")) {
    try {
      const parsed = JSON.parse(value);

      if (
        typeof parsed.hours === "number" &&
        typeof parsed.minutes === "number" &&
        typeof parsed.seconds === "number"
      ) {
        return [parsed.hours, parsed.minutes, parsed.seconds]
          .map((part) => String(part).padStart(2, "0"))
          .join(":");
      }
    } catch (error) {
      return value;
    }
  }

  return value;
}

function buildDetailEntries(node) {
  if (!node?.details) {
    return {
      hiddenCount: 0,
      visibleEntries: [],
    };
  }

  const details = node.details;
  const priorityFields = PRIORITY_FIELDS[node.type] || [];
  const prioritySet = new Set(priorityFields);
  const orderedEntries = [];

  for (const field of priorityFields) {
    if (field in details) {
      orderedEntries.push([field, details[field]]);
    }
  }

  for (const entry of Object.entries(details)) {
    if (!prioritySet.has(entry[0])) {
      orderedEntries.push(entry);
    }
  }

  return {
    hiddenCount: Math.max(orderedEntries.length - MAX_VISIBLE_DETAIL_ENTRIES, 0),
    visibleEntries: orderedEntries.slice(0, MAX_VISIBLE_DETAIL_ENTRIES),
  };
}

function summarizeGraphData(graphData) {
  const counts = {};

  for (const node of graphData.nodes) {
    counts[node.type] = (counts[node.type] || 0) + 1;
  }

  return counts;
}

function countConnections(graphData, nodeId) {
  return graphData.links.reduce((total, link) => {
    const normalizedLink = normalizeLink(link);
    return normalizedLink.source === nodeId || normalizedLink.target === nodeId ? total + 1 : total;
  }, 0);
}

function isAttachedToSelectedNode(link, selectedNodeId) {
  if (!selectedNodeId) {
    return false;
  }

  const normalizedLink = normalizeLink(link);
  return normalizedLink.source === selectedNodeId || normalizedLink.target === selectedNodeId;
}

function drawLabel(context, node, label, radius, globalScale) {
  const fontSize = 12 / globalScale;
  const horizontalPadding = 7 / globalScale;
  const verticalPadding = 4 / globalScale;

  context.font = `600 ${fontSize}px "Avenir Next", "Segoe UI", sans-serif`;
  const textWidth = context.measureText(label).width;
  const boxWidth = textWidth + horizontalPadding * 2;
  const boxHeight = fontSize + verticalPadding * 2;
  const x = node.x + radius + 8 / globalScale;
  const y = node.y - boxHeight / 2;

  context.fillStyle = "rgba(42, 47, 57, 0.88)";
  context.fillRect(x, y, boxWidth, boxHeight);
  context.fillStyle = "#ffffff";
  context.textAlign = "left";
  context.textBaseline = "middle";
  context.fillText(label, x + horizontalPadding, node.y);
}

export default function Graph({
  initialEntity = "billing",
  initialId = "90504204",
}) {
  const graphContainerRef = useRef(null);
  const graphInstanceRef = useRef(null);
  const expandedNodeIdsRef = useRef(new Set());
  const hoveredNodeIdRef = useRef("");
  const selectedNodeIdRef = useRef("");
  const suppressBackgroundClickUntilRef = useRef(0);
  const shouldFitGraphRef = useRef(false);
  const [graphData, setGraphData] = useState(DEFAULT_GRAPH);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [overlayVisible, setOverlayVisible] = useState(true);
  const [summaryVisible, setSummaryVisible] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState("");

  const selectedNode =
    graphData.nodes.find((node) => node.id === selectedNodeId) || null;
  const detailEntries = buildDetailEntries(selectedNode);
  const graphSummary = summarizeGraphData(graphData);
  const graphSummaryEntries = Object.entries(graphSummary).sort(([leftType], [rightType]) => {
    const leftLevel = PROCESS_LEVELS[leftType] ?? Number.MAX_SAFE_INTEGER;
    const rightLevel = PROCESS_LEVELS[rightType] ?? Number.MAX_SAFE_INTEGER;

    if (leftLevel !== rightLevel) {
      return leftLevel - rightLevel;
    }

    return (ENTITY_TITLES[leftType] || leftType).localeCompare(
      ENTITY_TITLES[rightType] || rightType
    );
  });
  const selectedNodeConnections = selectedNode
    ? countConnections(graphData, selectedNode.id)
    : 0;

  const syncGraphSize = useCallback(() => {
    const container = graphContainerRef.current;
    const graph = graphInstanceRef.current;

    if (!container || !graph) {
      return;
    }

    const { clientHeight, clientWidth } = container;

    if (!clientWidth || !clientHeight) {
      return;
    }

    graph.width(clientWidth).height(clientHeight);
  }, []);

  const loadGraph = useCallback(async (entity, entityId, options = {}) => {
    const expansionKey = `${entity}:${entityId}`;
    const { fitToCanvas = false } = options;

    if (!entity || !entityId || expandedNodeIdsRef.current.has(expansionKey)) {
      return;
    }

    setLoading(true);
    setErrorMessage("");

    try {
      const response = await axios.get(`${API_BASE_URL}/graph`, {
        params: {
          entity,
          id: entityId,
        },
      });

      expandedNodeIdsRef.current.add(expansionKey);
      shouldFitGraphRef.current = fitToCanvas;

      setGraphData((currentGraph) => mergeGraphData(currentGraph, response.data));
    } catch (error) {
      setErrorMessage(
        error?.response?.data?.error?.message || "Unable to load graph data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const handleNodeClick = useCallback((node, event) => {
    suppressBackgroundClickUntilRef.current = Date.now() + 450;
    event?.stopPropagation?.();
    selectedNodeIdRef.current = node.id;
    setOverlayVisible(true);
    setSelectedNodeId(node.id);
    loadGraph(node.type, node.entityId, { fitToCanvas: false });

    if (
      graphInstanceRef.current &&
      Number.isFinite(node.x) &&
      Number.isFinite(node.y)
    ) {
      graphInstanceRef.current.centerAt(node.x, node.y, 500);
      graphInstanceRef.current.zoom(2.4, 500);
    }
  }, [loadGraph]);

  const handleMinimize = useCallback(() => {
    selectedNodeIdRef.current = "";
    setSelectedNodeId("");

    if (graphInstanceRef.current) {
      graphInstanceRef.current.zoomToFit(700, 90);
    }
  }, []);

  const drawNode = (node, context, globalScale) => {
    if (!Number.isFinite(node.x) || !Number.isFinite(node.y)) {
      return;
    }

    const isHovered = hoveredNodeIdRef.current === node.id;
    const isSelected = selectedNodeIdRef.current === node.id;
    const radius = isSelected ? 8.4 : isHovered ? 5.2 : 3.2;

    context.beginPath();
    context.arc(node.x, node.y, radius, 0, 2 * Math.PI, false);
    context.fillStyle = isSelected ? nodeColor(node.type) : "#ffffff";
    context.fill();
    context.lineWidth = isSelected ? 2.8 : 1.8;
    context.strokeStyle = nodeColor(node.type);
    context.stroke();

    if (isSelected) {
      context.beginPath();
      context.arc(node.x, node.y, radius + 5, 0, 2 * Math.PI, false);
      context.strokeStyle = "rgba(62, 150, 239, 0.18)";
      context.lineWidth = 7;
      context.stroke();
    }

    if (isSelected || isHovered) {
      drawLabel(
        context,
        node,
        `${ENTITY_TITLES[node.type] || node.type} ${node.entityId}`,
        radius,
        globalScale
      );
    }
  };

  useEffect(() => {
    const container = graphContainerRef.current;

    if (!container) {
      return undefined;
    }

    const graph = new ForceGraph(container)
      .autoPauseRedraw(false)
      .backgroundColor("transparent")
      .d3AlphaDecay(0.035)
      .cooldownTicks(180)
      .d3VelocityDecay(0.28)
      .enableNodeDrag(false)
      .linkCurvature(0.03)
      .linkColor((link) =>
        isAttachedToSelectedNode(link, selectedNodeIdRef.current)
          ? "rgba(59, 164, 255, 0.88)"
          : "rgba(96, 165, 250, 0.48)"
      )
      .linkWidth((link) =>
        isAttachedToSelectedNode(link, selectedNodeIdRef.current) ? 3.1 : 1.35
      )
      .nodeCanvasObject(drawNode)
      .nodeLabel((node) => `${ENTITY_TITLES[node.type] || node.type} ${node.entityId}`)
      .onBackgroundClick(() => {
        if (Date.now() < suppressBackgroundClickUntilRef.current) {
          return;
        }

        selectedNodeIdRef.current = "";
        setSelectedNodeId("");
      })
      .onNodeClick((node, event) => handleNodeClick(node, event))
      .onNodeHover((node) => {
        document.body.style.cursor = node ? "pointer" : "default";
        hoveredNodeIdRef.current = node?.id || "";
      })
      .warmupTicks(120);

    const chargeForce = graph.d3Force("charge");
    const linkForce = graph.d3Force("link");

    if (chargeForce) {
      chargeForce.strength(-180).distanceMax(620);
    }

    if (linkForce) {
      linkForce.distance(58).strength(0.9);
    }

    graphInstanceRef.current = graph;
    syncGraphSize();

    let resizeObserver = null;

    if (typeof ResizeObserver === "function") {
      resizeObserver = new ResizeObserver(() => {
        syncGraphSize();
      });
      resizeObserver.observe(container);
    } else {
      window.addEventListener("resize", syncGraphSize);
    }

    return () => {
      if (resizeObserver) {
        resizeObserver.disconnect();
      } else {
        window.removeEventListener("resize", syncGraphSize);
      }

      document.body.style.cursor = "default";
      graph._destructor();
      graphInstanceRef.current = null;
    };
  }, [handleNodeClick, syncGraphSize]);

  useEffect(() => {
    const graph = graphInstanceRef.current;

    if (!graph) {
      return undefined;
    }

    graph
      .graphData(graphData)
      .linkColor((link) =>
        isAttachedToSelectedNode(link, selectedNodeIdRef.current)
          ? "rgba(59, 164, 255, 0.88)"
          : "rgba(96, 165, 250, 0.48)"
      )
      .linkWidth((link) =>
        isAttachedToSelectedNode(link, selectedNodeIdRef.current) ? 3.1 : 1.35
      )
      .nodeCanvasObject(drawNode);

    syncGraphSize();

    if (!shouldFitGraphRef.current || !graphData.nodes.length) {
      return undefined;
    }

    shouldFitGraphRef.current = false;
    const frameId = window.requestAnimationFrame(() => {
      graph.zoomToFit(700, 90);
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [graphData, syncGraphSize]);

  useEffect(() => {
    expandedNodeIdsRef.current = new Set();
    hoveredNodeIdRef.current = "";
    selectedNodeIdRef.current = "";
    shouldFitGraphRef.current = true;
    setGraphData(DEFAULT_GRAPH);
    setSelectedNodeId("");
    loadGraph(initialEntity, initialId, { fitToCanvas: true });
  }, [initialEntity, initialId, loadGraph]);

  return (
    <section className="map-stage">
      <div className="map-toolbar">
        <button
          className="control-button control-button--light"
          onClick={handleMinimize}
          type="button"
        >
          Minimize
        </button>
        <button
          className="control-button control-button--dark"
          onClick={() => setOverlayVisible((currentValue) => !currentValue)}
          type="button"
        >
          {overlayVisible ? "Hide Node Details" : "Show Node Details"}
        </button>
        <button
          className="control-button control-button--light"
          onClick={() => setSummaryVisible((currentValue) => !currentValue)}
          type="button"
        >
          {summaryVisible ? "Hide Map Info" : "Show Map Info"}
        </button>
      </div>

      {loading ? <div className="map-status">Loading graph</div> : null}
      {errorMessage ? <div className="map-error">{errorMessage}</div> : null}

      <div className="map-surface">
        <div className="map-canvas" ref={graphContainerRef} />

        {summaryVisible ? (
          <div className="map-summary">
            <div className="map-summary__totals">
              <span>{graphData.nodes.length} nodes</span>
              <span>{graphData.links.length} links</span>
            </div>
            <div className="map-summary__legend">
              {graphSummaryEntries.map(([type, count]) => (
                <div className="map-summary__item" key={type}>
                  <span
                    className="map-summary__dot"
                    style={{ "--legend-color": nodeColor(type) }}
                  />
                  <span>{ENTITY_TITLES[type] || formatFieldLabel(type)}</span>
                  <strong>{count}</strong>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {overlayVisible && selectedNode ? (
          <aside className="entity-card">
            <div className="entity-card__header">
              <h3>{ENTITY_TITLES[selectedNode.type] || selectedNode.label}</h3>
              <p>{selectedNode.label}</p>
            </div>

            <div className="entity-card__body">
              <div className="entity-card__row">
                <span>Entity</span>
                <span>{ENTITY_TITLES[selectedNode.type] || selectedNode.type}</span>
              </div>

              {detailEntries.visibleEntries.map(([field, value]) => (
                <div className="entity-card__row" key={field}>
                  <span>{formatFieldLabel(field)}</span>
                  <span>{formatFieldValue(value)}</span>
                </div>
              ))}

              {detailEntries.hiddenCount ? (
                <p className="entity-card__hint">Additional fields hidden for readability</p>
              ) : null}

              <div className="entity-card__row entity-card__row--footer">
                <span>Connections</span>
                <span>{selectedNodeConnections}</span>
              </div>
            </div>
          </aside>
        ) : null}
      </div>
    </section>
  );
}
