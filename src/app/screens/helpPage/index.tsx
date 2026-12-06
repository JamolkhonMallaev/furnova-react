import React, { useEffect, useMemo, useState } from "react";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  Container,
  Tab,
  Tabs,
} from "@mui/material";
import TabContext from "@mui/lab/TabContext";
import TabPanel from "@mui/lab/TabPanel";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import SearchIcon from "@mui/icons-material/Search";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import SendOutlinedIcon from "@mui/icons-material/SendOutlined";
import { useHistory, useLocation } from "react-router-dom";
import { terms } from "../../../lib/data/terms";
import { faq, FAQ_CATEGORIES } from "../../../lib/data/faq";
import { useGlobals } from "../../hooks/useGlobals";
import MemberService from "../../services/MemberService";
import { Customer } from "../../../lib/types/member"; // @ts-ignore
import "../../../css/help.css";

type HelpTabKey = "terms" | "faq" | "contact";

const TAB_TO_VALUE: Record<HelpTabKey, string> = {
  terms: "1",
  faq: "2",
  contact: "3",
};

const VALUE_TO_TAB: Record<string, HelpTabKey> = {
  "1": "terms",
  "2": "faq",
  "3": "contact",
};

const INQUIRY_CATEGORIES = [
  "General Inquiry",
  "Order Support",
  "Product Information",
  "Shipping & Delivery",
  "Returns & Refunds",
  "Other",
];

interface ContactFormState {
  fullName: string;
  email: string;
  subject: string;
  category: string;
  message: string;
}

interface ContactFormErrors {
  fullName?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export default function HelpPage() {
  const { authMember } = useGlobals();
  const location = useLocation();
  const history = useHistory();

  // Resolve initial tab from URL query (?tab=terms|faq|contact), defaulting to TERMS ("1")
  const resolveTabFromSearch = (search: string): string => {
    const param = new URLSearchParams(search).get("tab")?.toLowerCase() as
      | HelpTabKey
      | undefined;
    return param && TAB_TO_VALUE[param] ? TAB_TO_VALUE[param] : "1";
  };

  const [value, setValue] = useState<string>(() =>
    resolveTabFromSearch(location.search),
  );
  const [showroomInfo, setShowroomInfo] = useState<Customer | null>(null);

  // FAQ state
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [faqQuery, setFaqQuery] = useState<string>("");
  const [expandedPanel, setExpandedPanel] = useState<string | false>("panel-0");

  // Contact form state
  const [formState, setFormState] = useState<ContactFormState>({
    fullName: authMember?.name || authMember?.name || "",
    email: "",
    subject: "",
    category: "General Inquiry",
    message: "",
  });
  const [formErrors, setFormErrors] = useState<ContactFormErrors>({});
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [noticeState, setNoticeState] = useState<{
    type: "info" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    setValue(resolveTabFromSearch(location.search));
  }, [location.search]);

  useEffect(() => {
    if (authMember) {
      setFormState((prev) => ({
        ...prev,
        fullName: prev.fullName || authMember.name || authMember.name || "",
      }));
    }
  }, [authMember]);

  // Load real showroom metadata from existing MemberService.getRestaurant()
  useEffect(() => {
    let isMounted = true;
    const memberService = new MemberService();
    memberService
      .getRestaurant()
      .then((data) => {
        if (isMounted) setShowroomInfo(data);
      })
      .catch(() => {
        // Gracefully hide optional showroom fields if unavailable
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const handleTabChange = (_e: React.SyntheticEvent, newValue: string) => {
    setValue(newValue);
    const tabKey = VALUE_TO_TAB[newValue] || "terms";
    history.replace({
      pathname: location.pathname,
      search: `?tab=${tabKey}`,
    });
  };

  // Filtered FAQ list
  const filteredFaq = useMemo(() => {
    const query = faqQuery.trim().toLowerCase();
    return faq.filter((item) => {
      const matchesCategory =
        selectedCategory === "All" || item.category === selectedCategory;
      const matchesSearch =
        !query ||
        item.question.toLowerCase().includes(query) ||
        item.answer.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, faqQuery]);

  const validateContactForm = (): boolean => {
    const errors: ContactFormErrors = {};
    if (!formState.fullName.trim()) {
      errors.fullName = "Please enter your full name.";
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formState.email.trim()) {
      errors.email = "Please enter your email address.";
    } else if (!emailRegex.test(formState.email.trim())) {
      errors.email = "Please enter a valid email address.";
    }
    if (!formState.subject.trim()) {
      errors.subject = "Please enter a subject for your inquiry.";
    }
    if (!formState.message.trim() || formState.message.trim().length < 10) {
      errors.message = "Please enter a message (at least 10 characters).";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleContactSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;
    setNoticeState(null);

    if (!validateContactForm()) return;

    setSubmitting(true);
    try {
      // No dedicated contact API endpoint exists in MemberService/OrderService/ProductService.
      // Honest frontend feedback without fabricating a fake backend API response:
      setNoticeState({
        type: "info",
        text: "Direct in-app message delivery is not yet connected to a backend ticket endpoint. Please reach our showroom team using the verified contact details on the left.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const showroomAddress = showroomInfo?.address || showroomInfo?.address;
  const showroomPhone = showroomInfo?.phone || showroomInfo?.phone;
  const showroomDesc = showroomInfo?.description || showroomInfo?.description;

  return (
    <div className="help-page">
      <Container maxWidth="lg" className="help-container">
        <TabContext value={value}>
          {/* B. HELP NAVIGATION TABS */}
          <Box className="help-tabs-wrapper">
            <Tabs
              value={value}
              onChange={handleTabChange}
              aria-label="Furnova help center sections"
              className="furnova-help-tabs"
              variant="fullWidth"
            >
              <Tab label="TERMS" value="1" />
              <Tab label="FAQ" value="2" />
              <Tab label="CONTACT" value="3" />
            </Tabs>
          </Box>

          <Box className="help-main-content">
            {/* 4. TERMS SECTION (DEFAULT ACTIVE) */}
            <TabPanel value="1" sx={{ p: 0 }}>
              <section
                className="furnova-terms-card"
                aria-label="Terms and conditions"
              >
                <div className="terms-rows-list">
                  {terms.map((statement, index) => (
                    <div key={index} className="terms-row-item">
                      <p>{statement}</p>
                    </div>
                  ))}
                </div>
              </section>
            </TabPanel>

            {/* 5. FAQ SECTION */}
            <TabPanel value="2" sx={{ p: 0 }}>
              <section className="furnova-faq-section" aria-label="FAQ">
                <div className="faq-header-bar">
                  <div>
                    <h2 className="help-section-heading">
                      Frequently Asked Questions
                    </h2>
                    <p className="help-section-subtext">
                      Answers regarding orders, white-glove delivery, bespoke
                      materials, and account care.
                    </p>
                  </div>

                  <div className="faq-search-box">
                    <SearchIcon sx={{ fontSize: 18, color: "#77736D" }} />
                    <input
                      type="search"
                      value={faqQuery}
                      onChange={(e) => setFaqQuery(e.target.value)}
                      placeholder="Search questions..."
                      aria-label="Search frequently asked questions"
                    />
                  </div>
                </div>

                {/* Category Filter Pills */}
                <div
                  className="faq-category-bar"
                  role="group"
                  aria-label="Filter FAQ by category"
                >
                  {FAQ_CATEGORIES.map((category) => (
                    <button
                      key={category}
                      type="button"
                      className={`faq-category-pill ${
                        selectedCategory === category ? "active" : ""
                      }`}
                      onClick={() => {
                        setSelectedCategory(category);
                        setExpandedPanel("panel-0");
                      }}
                    >
                      {category}
                    </button>
                  ))}
                </div>

                {/* Accordion List */}
                {filteredFaq.length > 0 ? (
                  <div className="furnova-faq-list">
                    {filteredFaq.map((item, idx) => {
                      const panelKey = `panel-${idx}`;
                      return (
                        <Accordion
                          key={item.question}
                          expanded={expandedPanel === panelKey}
                          onChange={(_e, isExpanded) =>
                            setExpandedPanel(isExpanded ? panelKey : false)
                          }
                          disableGutters
                          elevation={0}
                          className="furnova-faq-accordion"
                        >
                          <AccordionSummary
                            expandIcon={
                              <ExpandMoreIcon sx={{ color: "#CC7055" }} />
                            }
                            aria-controls={`${panelKey}-content`}
                            id={`${panelKey}-header`}
                          >
                            <div className="faq-summary-copy">
                              <span className="faq-item-tag">
                                {item.category}
                              </span>
                              <span className="faq-question-text">
                                {item.question}
                              </span>
                            </div>
                          </AccordionSummary>
                          <AccordionDetails>
                            <p className="faq-answer-text">{item.answer}</p>
                          </AccordionDetails>
                        </Accordion>
                      );
                    })}
                  </div>
                ) : (
                  <div className="help-empty-box">
                    <p>No matching questions found for "{faqQuery}".</p>
                    <Button
                      variant="outlined"
                      className="help-outline-btn"
                      onClick={() => {
                        setSelectedCategory("All");
                        setFaqQuery("");
                      }}
                    >
                      Reset Filters
                    </Button>
                  </div>
                )}
              </section>
            </TabPanel>

            {/* 6. CONTACT SECTION */}
            <TabPanel value="3" sx={{ p: 0 }}>
              <section
                className="furnova-contact-grid"
                aria-label="Contact customer support"
              >
                {/* Left Column: Contact Information */}
                <aside className="contact-info-card">
                  <span className="contact-eyebrow">CLIENT CONCIERGE</span>
                  <h2 className="help-section-heading">Customer Support</h2>
                  <p className="help-section-subtext">
                    Have a question about an architectural piece, upholstery
                    swatches, or an existing showroom order? Reach out to our
                    specialist team.
                  </p>

                  <div className="contact-details-list">
                    {showroomInfo?.name && (
                      <div className="contact-detail-row">
                        <div className="contact-detail-icon">
                          <StorefrontOutlinedIcon sx={{ fontSize: 19 }} />
                        </div>
                        <div>
                          <span className="detail-label">Showroom</span>
                          <strong>{showroomInfo.name}</strong>
                        </div>
                      </div>
                    )}

                    {showroomPhone && (
                      <div className="contact-detail-row">
                        <div className="contact-detail-icon">
                          <PhoneOutlinedIcon sx={{ fontSize: 19 }} />
                        </div>
                        <div>
                          <span className="detail-label">Telephone</span>
                          <strong>{showroomPhone}</strong>
                        </div>
                      </div>
                    )}

                    {showroomAddress && (
                      <div className="contact-detail-row">
                        <div className="contact-detail-icon">
                          <LocationOnOutlinedIcon sx={{ fontSize: 19 }} />
                        </div>
                        <div>
                          <span className="detail-label">Flagship Address</span>
                          <strong>{showroomAddress}</strong>
                        </div>
                      </div>
                    )}

                    <div className="contact-detail-row">
                      <div className="contact-detail-icon">
                        <AccessTimeOutlinedIcon sx={{ fontSize: 19 }} />
                      </div>
                      <div>
                        <span className="detail-label">Concierge Hours</span>
                        <strong>Mon – Sat, 10:00 AM – 7:00 PM</strong>
                      </div>
                    </div>
                  </div>

                  {showroomDesc && (
                    <p className="contact-showroom-note">{showroomDesc}</p>
                  )}
                </aside>

                {/* Right Column: Contact Form */}
                <div className="contact-form-card">
                  <h3 className="contact-form-title">Send an Inquiry</h3>
                  <p className="contact-form-subtitle">
                    Complete the fields below and include your Order ID if
                    inquiring about an active order.
                  </p>

                  {noticeState && (
                    <Alert
                      severity={noticeState.type}
                      sx={{ mb: 2.5, borderRadius: "12px" }}
                    >
                      {noticeState.text}
                    </Alert>
                  )}

                  <form
                    onSubmit={handleContactSubmit}
                    noValidate
                    className="furnova-contact-form"
                  >
                    <div className="contact-form-row-2">
                      <div className="furnova-field">
                        <label htmlFor="contactFullName">Full Name *</label>
                        <input
                          id="contactFullName"
                          type="text"
                          value={formState.fullName}
                          onChange={(e) =>
                            setFormState((prev) => ({
                              ...prev,
                              fullName: e.target.value,
                            }))
                          }
                          placeholder="Your full name"
                          aria-invalid={Boolean(formErrors.fullName)}
                        />
                        {formErrors.fullName && (
                          <span className="field-error">
                            {formErrors.fullName}
                          </span>
                        )}
                      </div>

                      <div className="furnova-field">
                        <label htmlFor="contactEmail">Email Address *</label>
                        <input
                          id="contactEmail"
                          type="email"
                          value={formState.email}
                          onChange={(e) =>
                            setFormState((prev) => ({
                              ...prev,
                              email: e.target.value,
                            }))
                          }
                          placeholder="you@example.com"
                          aria-invalid={Boolean(formErrors.email)}
                        />
                        {formErrors.email && (
                          <span className="field-error">
                            {formErrors.email}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="contact-form-row-2">
                      <div className="furnova-field">
                        <label htmlFor="contactCategory">
                          Inquiry Category
                        </label>
                        <select
                          id="contactCategory"
                          value={formState.category}
                          onChange={(e) =>
                            setFormState((prev) => ({
                              ...prev,
                              category: e.target.value,
                            }))
                          }
                        >
                          {INQUIRY_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="furnova-field">
                        <label htmlFor="contactSubject">Subject *</label>
                        <input
                          id="contactSubject"
                          type="text"
                          value={formState.subject}
                          onChange={(e) =>
                            setFormState((prev) => ({
                              ...prev,
                              subject: e.target.value,
                            }))
                          }
                          placeholder="Brief summary"
                          aria-invalid={Boolean(formErrors.subject)}
                        />
                        {formErrors.subject && (
                          <span className="field-error">
                            {formErrors.subject}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="furnova-field">
                      <label htmlFor="contactMessage">Message *</label>
                      <textarea
                        id="contactMessage"
                        rows={5}
                        value={formState.message}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            message: e.target.value,
                          }))
                        }
                        placeholder="How can our showroom team assist you?"
                        aria-invalid={Boolean(formErrors.message)}
                      />
                      {formErrors.message && (
                        <span className="field-error">
                          {formErrors.message}
                        </span>
                      )}
                    </div>

                    <div className="contact-submit-row">
                      <Button
                        type="submit"
                        variant="contained"
                        disabled={submitting}
                        className="furnova-submit-btn"
                        endIcon={<SendOutlinedIcon sx={{ fontSize: 16 }} />}
                      >
                        {submitting ? "Sending..." : "Send Message"}
                      </Button>
                    </div>
                  </form>
                </div>
              </section>
            </TabPanel>
          </Box>
        </TabContext>
      </Container>
    </div>
  );
}
