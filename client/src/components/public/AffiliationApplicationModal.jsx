import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2, Send } from "lucide-react";
import api from "../../api/axios";

const initialForm = {
  academy_name: "",
  name: "",
  permanent_address: "",
  pin_code: "",
  district_name: "",
  contact_no: "",
  sex: "",
  date_of_birth: "",
  nationality: "",
  martial_arts_experience: "",
};

const AffiliationApplicationModal = ({ isOpen, onClose, onSuccess }) => {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: name === "academy_name" ? value.toUpperCase() : value,
    }));

    setError("");
    setSuccess("");
  };

  const calculateAge = (dob) => {
    if (!dob) return "";

    const birthDate = new Date(`${dob}T00:00:00`);
    const today = new Date();

    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDifference = today.getMonth() - birthDate.getMonth();

    if (
      monthDifference < 0 ||
      (monthDifference === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }

    return age >= 0 ? age : "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const age = calculateAge(form.date_of_birth);

    if (!age && form.date_of_birth) {
      setError("Please enter a valid date of birth.");
      return;
    }

    if (!/^[0-9]{6}$/.test(form.pin_code)) {
      setError("Please enter a valid 6-digit PIN code.");
      return;
    }

    if (!/^[0-9]{10}$/.test(form.contact_no)) {
      setError("Please enter a valid 10-digit contact number.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      await api.post("/affiliation-applications", form);

      setSuccess(
        "Your affiliation application has been submitted successfully!",
      );
      setForm(initialForm);

      if (onSuccess) onSuccess();

      setTimeout(() => {
        onClose();
        setSuccess("");
      }, 1500);
    } catch (err) {
      console.error("Failed to submit affiliation application:", err);

      const validationErrors = err?.response?.data?.errors;

      if (validationErrors) {
        setError(Object.values(validationErrors).flat().join(" "));
      } else {
        setError(
          err?.response?.data?.message ||
            "Something went wrong. Please try again.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition-all placeholder:text-gray-400 focus:border-orange-500 focus:bg-white focus:ring-2 focus:ring-orange-500/10";

  const labelClass =
    "mb-2 block text-xs font-bold uppercase tracking-wider text-gray-600";

  const instructionClass =
    "mt-1 block text-[10px] font-medium normal-case tracking-normal text-primary";

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={!loading ? onClose : undefined}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            className="relative z-10 flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-black px-5 py-5 sm:px-8">
              <div>
                <p className="mb-1 text-[10px] font-black uppercase tracking-[3px] text-orange-500">
                  Join Our Network
                </p>
                <h2 className="text-xl font-black uppercase tracking-tight text-white sm:text-2xl">
                  Affiliation Application
                </h2>
                <p className="mt-1 text-xs text-gray-400">
                  Fill in your details to apply for affiliation.
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="rounded-full bg-white/10 p-2 text-white transition hover:bg-orange-500 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            {/* Form */}
            <form
              onSubmit={handleSubmit}
              className="overflow-y-auto px-5 py-6 sm:px-8"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {/* Academy Name */}
                <div className="sm:col-span-2">
                  <label className={labelClass}>Academy Name *</label>
                  <input
                    type="text"
                    name="academy_name"
                    value={form.academy_name}
                    onChange={handleChange}
                    placeholder="ENTER ACADEMY NAME"
                    className={inputClass}
                    required
                  />
                  <span className={instructionClass}>
                    (In capital letters as entered in School Records)
                  </span>
                </div>

                {/* Applicant Name */}
                <div>
                  <label className={labelClass}>
                    Name *
                    
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    className={inputClass}
                    required
                  />
                  <span className={instructionClass}>
                      (Owner/person who handles the academy)
                    </span>
                </div>

                {/* Contact Number */}
                <div>
                  <label className={labelClass}>Contact No *</label>
                  <input
                    type="tel"
                    name="contact_no"
                    value={form.contact_no}
                    onChange={(e) => {
                      const value = e.target.value
                        .replace(/\D/g, "")
                        .slice(0, 10);
                      setForm((prev) => ({ ...prev, contact_no: value }));
                      setError("");
                    }}
                    placeholder="Enter 10-digit contact number"
                    className={inputClass}
                    maxLength={10}
                    inputMode="numeric"
                    required
                  />
                </div>

                {/* Permanent Address */}
                <div className="sm:col-span-2">
                  <label className={labelClass}>Permanent Address *</label>
                  <textarea
                    name="permanent_address"
                    value={form.permanent_address}
                    onChange={handleChange}
                    placeholder="Enter your complete permanent address"
                    rows={3}
                    className={`${inputClass} resize-none`}
                    required
                  />
                </div>

                {/* PIN Code */}
                <div>
                  <label className={labelClass}>PIN Code *</label>
                  <input
                    type="text"
                    name="pin_code"
                    value={form.pin_code}
                    onChange={(e) => {
                      const value = e.target.value
                        .replace(/\D/g, "")
                        .slice(0, 6);
                      setForm((prev) => ({ ...prev, pin_code: value }));
                      setError("");
                    }}
                    placeholder="Enter 6-digit PIN code"
                    className={inputClass}
                    maxLength={6}
                    inputMode="numeric"
                    required
                  />
                </div>

                {/* District */}
                <div>
                  <label className={labelClass}>District Name *</label>
                  <input
                    type="text"
                    name="district_name"
                    value={form.district_name}
                    onChange={handleChange}
                    placeholder="Enter district name"
                    className={inputClass}
                    required
                  />
                </div>

                {/* Sex */}
                <div>
                  <label className={labelClass}>Sex *</label>
                  <select
                    name="sex"
                    value={form.sex}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  >
                    <option value="">Select sex</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                {/* Date of Birth */}
                <div>
                  <label className={labelClass}>Date of Birth *</label>
                  <input
                    type="date"
                    name="date_of_birth"
                    value={form.date_of_birth}
                    onChange={handleChange}
                    max={new Date().toISOString().split("T")[0]}
                    className={inputClass}
                    required
                  />
                  {form.date_of_birth && (
                    <p className="mt-1.5 text-xs font-semibold text-primary">
                      Age: {calculateAge(form.date_of_birth)} years
                    </p>
                  )}
                </div>

                {/* Nationality */}
                <div>
                  <label className={labelClass}>Nationality *</label>
                  <input
                    type="text"
                    name="nationality"
                    value={form.nationality}
                    onChange={handleChange}
                    placeholder="Enter nationality"
                    className={inputClass}
                    required
                  />
                </div>

                {/* Martial Arts Experience */}
                <div className="sm:col-span-2">
                  <label className={labelClass}>Martial Arts Experience</label>
                  <textarea
                    name="martial_arts_experience"
                    value={form.martial_arts_experience}
                    onChange={handleChange}
                    placeholder="Describe your martial arts experience, training, achievements, years of practice, etc."
                    rows={4}
                    className={`${inputClass} resize-none`}
                  />
                </div>
              </div>

              {/* Error / Success */}
              {error && (
                <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              {success && (
                <div className="mt-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                  {success}
                </div>
              )}

              {/* Buttons */}
              <div className="mt-7 flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={loading}
                  className="rounded-full border border-gray-300 px-6 py-3 text-xs font-bold uppercase tracking-wider text-gray-600 transition hover:bg-gray-100 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center justify-center gap-2 rounded-full bg-primary2 px-7 py-3 text-xs font-black uppercase tracking-wider text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      Submit Application
                      <Send size={15} />
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default AffiliationApplicationModal;
