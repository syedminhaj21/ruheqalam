import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";

type EnquiryEmailProps = {
  name: string;
  email: string;
  message: string;
  artPieceTitle?: string | null;
};

export function EnquiryEmail({
  name,
  email,
  message,
  artPieceTitle,
}: EnquiryEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>New enquiry from {name}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={heading}>New customer enquiry</Heading>
          <Section>
            <Text style={label}>From</Text>
            <Text style={value}>
              {name} ({email})
            </Text>
            {artPieceTitle ? (
              <>
                <Text style={label}>Regarding artwork</Text>
                <Text style={value}>{artPieceTitle}</Text>
              </>
            ) : null}
            <Text style={label}>Message</Text>
            <Text style={value}>{message}</Text>
          </Section>
          <Hr />
          <Text style={footer}>Reply directly to respond to the customer.</Text>
        </Container>
      </Body>
    </Html>
  );
}

const main = {
  backgroundColor: "#f6f3ee",
  fontFamily: "Georgia, serif",
};

const container = {
  margin: "0 auto",
  padding: "24px",
  maxWidth: "560px",
};

const heading = {
  color: "#1a1510",
  fontSize: "22px",
};

const label = {
  color: "#6b6358",
  fontSize: "12px",
  marginBottom: "4px",
};

const value = {
  color: "#1a1510",
  fontSize: "15px",
  lineHeight: "1.5",
};

const footer = {
  color: "#6b6358",
  fontSize: "12px",
};

export default EnquiryEmail;
