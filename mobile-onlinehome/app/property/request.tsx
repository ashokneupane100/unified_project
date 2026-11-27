import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useMutation } from "@tanstack/react-query";
import { Button, Card, Chip, Field, useTheme } from "@onlinehome/mobile-ui";
import { NepalPaymentModal, useMobileApp } from "@onlinehome/mobile-features";

export default function RequestPropertyScreen() {
  const router = useRouter();
  const { colors, fs, lh, ico } = useTheme();
  const { api, authMe, locale, session } = useMobileApp();

  const [fullName, setFullName] = useState(authMe?.fullName || "");
  const [email, setEmail] = useState(authMe?.email || "");
  const [phone, setPhone] = useState(authMe?.phone || "");
  const [propertyType, setPropertyType] = useState("Room");
  const [location, setLocation] = useState("");
  const [budget, setBudget] = useState("10000 - 15000");
  const [additionalRequirements, setAdditionalRequirements] = useState("");
  const [createdRequestId, setCreatedRequestId] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () =>
      api.properties.createRequest({
        fullName,
        email,
        phone,
        propertyType,
        location,
        budget,
        financing: false,
        additionalRequirements,
      }),
    onSuccess: (res) => {
      if (session) {
        setCreatedRequestId(res.data.id);
      } else {
        Alert.alert("Request Submitted", "Our Field Partner will contact you soon.");
        router.back();
      }
    },
    onError: (err) => {
      Alert.alert("Error", err instanceof Error ? err.message : "Could not submit request.");
    },
  });

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <Card
        style={[
          styles.infoBanner,
          { backgroundColor: colors.primarySoft, borderColor: "#a7f3d0" },
        ]}
      >
        <Ionicons name="compass" size={ico(26)} color={colors.primary} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: "#065f46", fontSize: fs(15.5), fontWeight: "900" }}>
            {locale === "ne" ? "कोठा / घर खोज्नुहोस् (रु. ५००)" : "Room & Home Showing Service (NPR 500)"}
          </Text>
          <Text
            style={{
              color: "#047857",
              fontSize: fs(13.5),
              lineHeight: lh(13.5),
              marginTop: 2,
              fontWeight: "600",
            }}
          >
            {locale === "ne"
              ? "हाम्रा फिल्ड पार्टनरले तपाईँको बजेट र स्थान अनुसार प्रत्यक्ष कोठा देखाउनेछन्।"
              : "Our Kathmandu Field Partners match your budget and arrange verified in-person visits."}
          </Text>
        </View>
      </Card>

      <Card>
        <Text style={[styles.groupLabel, { color: colors.text, fontSize: fs(14) }]}>
          {locale === "ne" ? "प्रोपर्टीको प्रकार" : "Property Type *"}
        </Text>
        <View style={styles.chipRow}>
          {["Room", "Flat", "House", "Land", "Shutter"].map((pt) => (
            <Chip
              key={pt}
              label={pt}
              active={propertyType === pt}
              onPress={() => setPropertyType(pt)}
            />
          ))}
        </View>

        <Field
          label="Full Name *"
          icon="person-outline"
          value={fullName}
          onChangeText={setFullName}
          placeholder="Your full name"
        />
        <Field
          label="Email *"
          icon="mail-outline"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="you@example.com"
        />
        <Field
          label="Phone / WhatsApp *"
          icon="call-outline"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholder="98XXXXXXXX"
        />
        <Field
          label="Preferred Area / Location *"
          icon="location-outline"
          value={location}
          onChangeText={setLocation}
          placeholder="Kalanki, Baneshwor, Koteshwor..."
        />
        <Field
          label="Monthly Budget (NPR) *"
          icon="cash-outline"
          value={budget}
          onChangeText={setBudget}
        />
        <Field
          label="Additional Notes"
          icon="document-text-outline"
          value={additionalRequirements}
          onChangeText={setAdditionalRequirements}
          multiline
          placeholder="Parking, water, floor preference, family/students..."
        />
        <Button
          title="Submit & Pay NPR 500 Room-Showing Fee"
          icon="calendar-outline"
          loading={mutation.isPending}
          onPress={() => mutation.mutate()}
        />
      </Card>

      {createdRequestId && (
        <NepalPaymentModal
          visible
          onClose={() => {
            setCreatedRequestId(null);
            router.back();
          }}
          onPaymentComplete={() => {
            setCreatedRequestId(null);
            router.back();
          }}
          vertical="REAL_ESTATE"
          purpose="ROOM_SHOWING_FEE"
          referenceType="property_request"
          referenceId={createdRequestId}
          amountNpr={500}
          title="Room Showing Fee (NPR 500)"
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 120 },
  infoBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 14,
  },
  groupLabel: { fontWeight: "800", marginBottom: 8 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 12 },
});
